import type { InvoiceItem } from "./types";

/** Sazba DPH v procentech (první verze zná jen jednu). */
export const VAT_RATE = 21;

export interface Totals {
  base: number;
  vat: number;
  total: number;
}

/** Cena jedné položky v haléřích. Neplatná čísla se počítají jako 0. */
function itemCents(item: InvoiceItem): number {
  const { quantity, unitPrice } = item;
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) return 0;
  return Math.round(quantity * unitPrice * 100);
}

/** Cena jedné položky (počet × cena za kus) v Kč. */
export function itemTotal(item: InvoiceItem): number {
  return itemCents(item) / 100;
}

/** Spočítá základ, DPH a celkovou částku z položek. Počítá v haléřích, aby nevznikaly chyby zaokrouhlení. */
export function computeTotals(items: InvoiceItem[]): Totals {
  const baseCents = items.reduce((sum, item) => sum + itemCents(item), 0);
  const vatCents = Math.round((baseCents * VAT_RATE) / 100);
  return {
    base: baseCents / 100,
    vat: vatCents / 100,
    total: (baseCents + vatCents) / 100,
  };
}

const czk = new Intl.NumberFormat("cs-CZ", {
  style: "currency",
  currency: "CZK",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Naformátuje částku česky, např. „1 573 Kč“. */
export function formatCzk(amount: number): string {
  return czk.format(Number.isFinite(amount) ? amount : 0);
}

/** Převede text z políčka na číslo. Bere desetinnou čárku i mezery („1 250,5“). Prázdné nebo nesmyslné → NaN. */
export function parseAmount(text: string): number {
  const cleaned = text.replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

/** Číslo pro zobrazení v políčku (s desetinnou čárkou). Nula a neplatná čísla dají prázdný text. */
export function numberToInput(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "";
  return String(value).replace(".", ",");
}
