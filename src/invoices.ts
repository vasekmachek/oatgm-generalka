import { addDays, isValidIsoDate } from "./dates";
import { nextInvoiceNumber } from "./invoiceNumber";
import { computeTotals } from "./money";
import type { Client, Invoice, InvoiceItem } from "./types";

/** Výchozí splatnost ve dnech. */
export const DEFAULT_DUE_DAYS = 14;

/** Prázdná položka pro formulář. */
export function emptyItem(): InvoiceItem {
  return { name: "", quantity: 1, unitPrice: 0 };
}

/** Nová rozpracovaná faktura: číslo se doplní samo, splatnost za 14 dní. */
export function createDraft(id: string, clients: Client[], invoices: Invoice[], today: string): Invoice {
  const year = Number(today.slice(0, 4));
  return {
    id,
    number: nextInvoiceNumber(
      invoices.map((inv) => inv.number),
      year,
    ),
    clientId: clients.length === 1 ? clients[0].id : "",
    issueDate: today,
    dueDate: addDays(today, DEFAULT_DUE_DAYS),
    items: [emptyItem()],
    paid: false,
  };
}

/** Kopie faktury, kterou jde upravovat bez změny originálu. */
export function copyInvoice(invoice: Invoice): Invoice {
  return { ...invoice, items: invoice.items.map((item) => ({ ...item })) };
}

function isBlankItem(item: InvoiceItem): boolean {
  return item.name.trim() === "" && (!Number.isFinite(item.unitPrice) || item.unitPrice === 0);
}

/** Uklidí fakturu před uložením: ořízne texty a vyhodí úplně prázdné řádky položek. */
export function prepareInvoice(draft: Invoice): Invoice {
  return {
    ...draft,
    number: draft.number.trim(),
    items: draft.items.filter((item) => !isBlankItem(item)).map((item) => ({ ...item, name: item.name.trim() })),
  };
}

/** Zkontroluje fakturu. Vrací seznam chyb česky; prázdný seznam = jde uložit. */
export function validateInvoice(invoice: Invoice, clients: Client[], invoices: Invoice[]): string[] {
  const errors: string[] = [];
  if (!invoice.clientId || !clients.some((c) => c.id === invoice.clientId)) {
    errors.push("Vyber klienta.");
  }
  if (invoice.number.trim() === "") {
    errors.push("Doplň číslo faktury.");
  } else if (invoices.some((inv) => inv.id !== invoice.id && inv.number === invoice.number.trim())) {
    errors.push("Faktura s tímhle číslem už existuje.");
  }
  if (!isValidIsoDate(invoice.issueDate)) {
    errors.push("Zadej datum vystavení.");
  }
  if (!isValidIsoDate(invoice.dueDate)) {
    errors.push("Zadej datum splatnosti.");
  } else if (isValidIsoDate(invoice.issueDate) && invoice.dueDate < invoice.issueDate) {
    errors.push("Splatnost nemůže být dřív než vystavení.");
  }
  if (invoice.items.length === 0) {
    errors.push("Přidej aspoň jednu položku.");
  } else {
    if (invoice.items.some((item) => item.name.trim() === "")) {
      errors.push("Každá položka potřebuje název.");
    }
    if (invoice.items.some((item) => !Number.isFinite(item.quantity) || item.quantity <= 0)) {
      errors.push("Počet kusů musí být větší než nula.");
    }
    if (invoice.items.some((item) => !Number.isFinite(item.unitPrice) || item.unitPrice < 0)) {
      errors.push("Cena za kus musí být číslo, nejméně 0.");
    }
  }
  return errors;
}

/** Přepne stav zaplaceno/nezaplaceno u faktury s daným id. */
export function togglePaid(invoices: Invoice[], id: string): Invoice[] {
  return invoices.map((inv) => (inv.id === id ? { ...inv, paid: !inv.paid } : inv));
}

/** Seřadí faktury: nejdřív nezaplacené, v rámci skupiny od nejnovějšího čísla. */
export function sortInvoices(invoices: Invoice[]): Invoice[] {
  return [...invoices].sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    return b.number.localeCompare(a.number, "cs", { numeric: true });
  });
}

/** Kolik ti klienti ještě dluží (součet nezaplacených faktur s DPH) a kolik je takových faktur. */
export function unpaidSummary(invoices: Invoice[]): { count: number; amount: number } {
  const unpaid = invoices.filter((inv) => !inv.paid);
  const cents = unpaid.reduce((sum, inv) => sum + Math.round(computeTotals(inv.items).total * 100), 0);
  return { count: unpaid.length, amount: cents / 100 };
}
