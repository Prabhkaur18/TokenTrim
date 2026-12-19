const ALPHABET = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

/** Short, unguessable id for public report URLs (10 chars, ~58 bits of randomness). */
export function newReportId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function isReportId(value: string): boolean {
  return /^[0-9a-zA-Z]{10}$/.test(value);
}
