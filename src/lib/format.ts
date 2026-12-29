const grouped = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 });

export function money(n: number): string {
  const r = Math.round(n);
  return `${r < 0 ? "\u2212" : ""}$${grouped.format(Math.abs(r))}`;
}
export const signedMoney = (n: number) => (Math.round(n) > 0 ? "+" : "") + money(n);
/** Prices a person set: cents only when there are any. */
export const price = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;
export const roughMoney = (n: number) => money(Math.round(n / 100) * 100);
export const percent = (n: number | null) =>
  n === null ? "n/a" : `${n < 0 ? "\u2212" : ""}${Math.abs(n * 100).toFixed(1)}%`;
export const wholePercent = (n: number) => `${Math.round(n * 100)}%`;
export const nightsWord = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;
