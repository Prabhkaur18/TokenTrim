const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

/** Whole dollars for big numbers, cents for small ones so $0.40 doesn't show as $0. */
export function money(value: number): string {
  return Math.abs(value) >= 100 ? usd0.format(value) : usd2.format(value);
}

export function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}
