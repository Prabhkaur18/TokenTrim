import {
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
  HIGH_SAVINGS_THRESHOLD,
  LOW_SAVINGS_THRESHOLD,
  MIN_TIER,
  ROUTING_EASY_SHARE,
} from "./assumptions";
import type {
  LeverSavings,
  LineResult,
  ModelInfo,
  ModelOption,
  Report,
  Verdict,
  WorkloadLine,
} from "./types";

/*
 * Lever order (each step works on the output of the previous one):
 *   1. Model choice  — downgrade to the cheapest model that meets the quality tier.
 *   2. Routing       — only if no downgrade was possible: send an "easy" share to a small model.
 *   3. Caching       — priced on the model(s) chosen above, never on the replaced model.
 *   4. Batch         — discount on the batchable share of whatever is left.
 *   5. Committed     — Meterline's flat discount on the remainder.
 *
 * Each lever's saving is (cost before step) - (cost after step), so the savings add up
 * exactly to current - final. Nothing is counted twice by construction.
 */

interface Segment {
  model: ModelInfo;
  share: number; // share of the line's requests
}

interface PricingFlags {
  cache: boolean;
  batch: boolean;
  committed: boolean;
}

const NO_LEVERS: PricingFlags = { cache: false, batch: false, committed: false };

export function segmentCost(line: WorkloadLine, seg: Segment, flags: PricingFlags): number {
  const { model, share } = seg;
  const requests = line.requestsPerMonth * share;
  const inputTokens = requests * line.avgInputTokens;
  const outputTokens = requests * line.avgOutputTokens;

  let inputCost: number;
  if (flags.cache && model.cacheReadPerM !== null) {
    const prefix = inputTokens * line.cachedPrefixShare;
    const rest = inputTokens - prefix;
    const reads = prefix * CACHE_HIT_RATE;
    const writes = prefix - reads;
    const writePrice = model.cacheWritePerM ?? model.inputPerM;
    inputCost = rest * model.inputPerM + reads * model.cacheReadPerM + writes * writePrice;
  } else {
    inputCost = inputTokens * model.inputPerM;
  }
  let cost = (inputCost + outputTokens * model.outputPerM) / 1_000_000;

  if (flags.batch && model.batchDiscount !== null) {
    cost = cost * (1 - line.batchableShare * model.batchDiscount);
  }
  if (flags.committed) {
    cost = cost * (1 - COMMITTED_DISCOUNT);
  }
  return cost;
}

function totalCost(line: WorkloadLine, segs: Segment[], flags: PricingFlags): number {
  return segs.reduce((sum, s) => sum + segmentCost(line, s, flags), 0);
}

/**
 * Best cost a set of segments can reach with caching and batch (caching is only used
 * when it actually helps, e.g. not when cache writes cost more than they save).
 */
function bestPricing(line: WorkloadLine, segs: Segment[]): { cost: number; useCache: boolean } {
  const withCache = totalCost(line, segs, { cache: true, batch: true, committed: false });
  const without = totalCost(line, segs, { cache: false, batch: true, committed: false });
  return withCache < without ? { cost: withCache, useCache: true } : { cost: without, useCache: false };
}

/**
 * Models that meet the line's quality requirement, cheapest first.
 * Ranked on what the user would actually pay after caching and batch, not on list price:
 * a model with a batch API can beat a cheaper-per-token model that has none.
 */
export function rankOptions(line: WorkloadLine, catalog: ModelInfo[]): ModelOption[] {
  const minTier = MIN_TIER[line.quality];
  return catalog
    .filter((m) => m.tiers[line.taskType] >= minTier && m.availableToNewUsers !== false)
    .map((m) => ({
      modelId: m.id,
      listMonthly: segmentCost(line, { model: m, share: 1 }, NO_LEVERS),
      monthlyCost: bestPricing(line, [{ model: m, share: 1 }]).cost,
      tier: m.tiers[line.taskType],
    }))
    // Cheapest first, compared to the cent; on a tie, the higher quality tier wins.
    .sort((a, b) => Math.round(a.monthlyCost * 100) - Math.round(b.monthlyCost * 100) || b.tier - a.tier);
}

export function analyseLine(line: WorkloadLine, catalog: ModelInfo[]): LineResult {
  const byId = new Map(catalog.map((m) => [m.id, m]));
  const current = byId.get(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const levers: LeverSavings = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  const currentCost = totalCost(line, [{ model: current, share: 1 }], NO_LEVERS);

  // 1. Model choice: pick the model that is cheapest once caching and batch are applied.
  //    Its saving is booked at list price; caching and batch are then priced on the new model.
  const options = rankOptions(line, catalog);
  let segs: Segment[] = [{ model: current, share: 1 }];
  let cost = currentCost;
  const best = options[0] ? byId.get(options[0].modelId)! : current;
  if (best.id !== current.id && options[0].monthlyCost < bestPricing(line, segs).cost) {
    segs = [{ model: best, share: 1 }];
    const bestList = totalCost(line, segs, NO_LEVERS);
    levers.downgrade = cost - bestList;
    cost = bestList;
  }

  // 2. Routing (only when we stayed on the current model)
  let routing: LineResult["routing"] = null;
  if (segs[0].model.id === current.id) {
    const easyShare = ROUTING_EASY_SHARE[line.taskType];
    const smallest = rankOptionsAtTier(line, catalog, 1)[0];
    const small = smallest ? byId.get(smallest.modelId) : undefined;
    if (small && small.id !== current.id && easyShare > 0) {
      const routed: Segment[] = [
        { model: current, share: 1 - easyShare },
        { model: small, share: easyShare },
      ];
      if (bestPricing(line, routed).cost < bestPricing(line, segs).cost) {
        const routedList = totalCost(line, routed, NO_LEVERS);
        levers.routing = cost - routedList;
        segs = routed;
        cost = routedList;
        routing = { toModelId: small.id, share: easyShare };
      }
    }
  }

  // 3. Caching — skip if it would cost more (e.g. expensive writes, tiny prefix)
  const cached = totalCost(line, segs, { cache: true, batch: false, committed: false });
  const useCache = cached < cost;
  if (useCache) {
    levers.caching = cost - cached;
    cost = cached;
  }

  // 4. Batch
  const batched = totalCost(line, segs, { cache: useCache, batch: true, committed: false });
  if (batched < cost) {
    levers.batch = cost - batched;
    cost = batched;
  }
  const optimised = cost;

  // 5. Committed capacity (Meterline)
  const committed = totalCost(line, segs, { cache: useCache, batch: true, committed: true });
  levers.committed = cost - committed;

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: segs[0].model.id,
    routing,
    currentMonthly: currentCost,
    optimisedMonthly: optimised,
    withCommittedMonthly: committed,
    levers,
    topOptions: options.slice(0, 3),
    reason: buildReason(line, current, segs[0].model, routing, levers, byId),
  };
}

function rankOptionsAtTier(line: WorkloadLine, catalog: ModelInfo[], tier: 1 | 2 | 3) {
  return rankOptions({ ...line, quality: tier === 3 ? "frontier" : tier === 2 ? "good-enough" : "cheapest" }, catalog);
}

function buildReason(
  line: WorkloadLine,
  current: ModelInfo,
  recommended: ModelInfo,
  routing: LineResult["routing"],
  levers: LeverSavings,
  byId: Map<string, ModelInfo>,
): string {
  if (recommended.id !== current.id) {
    return `${recommended.name} meets your quality bar for ${line.taskType} and costs less per month than ${current.name} once caching and batch are applied.`;
  }
  if (routing) {
    const small = byId.get(routing.toModelId)!;
    return `You need frontier quality, so ${current.name} stays; sending ~${Math.round(routing.share * 100)}% of easy requests to ${small.name} cuts cost.`;
  }
  if (levers.caching > 0 || levers.batch > 0) {
    return `${current.name} is already the cheapest model that meets your quality bar; savings come from pricing features.`;
  }
  return `${current.name} is already the cheapest fit for this task and quality bar.`;
}

const sumLevers = (a: LeverSavings, b: LeverSavings): LeverSavings => ({
  downgrade: a.downgrade + b.downgrade,
  routing: a.routing + b.routing,
  caching: a.caching + b.caching,
  batch: a.batch + b.batch,
  committed: a.committed + b.committed,
});

export function buildReport(lines: WorkloadLine[], catalog: ModelInfo[]): Report {
  const results = lines.map((l) => analyseLine(l, catalog));
  const zero: LeverSavings = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  const currentMonthly = results.reduce((s, r) => s + r.currentMonthly, 0);
  const optimisedMonthly = results.reduce((s, r) => s + r.optimisedMonthly, 0);
  const withCommittedMonthly = results.reduce((s, r) => s + r.withCommittedMonthly, 0);
  const monthlySavings = currentMonthly - optimisedMonthly;

  let verdict: Verdict = "normal";
  if (monthlySavings > HIGH_SAVINGS_THRESHOLD) verdict = "high-savings";
  else if (monthlySavings < LOW_SAVINGS_THRESHOLD) verdict = "already-efficient";

  return {
    lines: results,
    totals: {
      currentMonthly,
      optimisedMonthly,
      withCommittedMonthly,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      levers: results.reduce((acc, r) => sumLevers(acc, r.levers), zero),
    },
    verdict,
  };
}
