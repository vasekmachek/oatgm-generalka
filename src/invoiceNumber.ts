/**
 * Další číslo faktury pro daný rok: 2026-001, 2026-002, …
 * Bere nejvyšší existující číslo daného roku a přičte jedničku.
 */
export function nextInvoiceNumber(existing: string[], year: number): string {
  let max = 0;
  for (const number of existing) {
    const match = /^(\d{4})-(\d+)$/.exec(number.trim());
    if (match && Number(match[1]) === year) {
      max = Math.max(max, Number(match[2]));
    }
  }
  return `${year}-${String(max + 1).padStart(3, "0")}`;
}
