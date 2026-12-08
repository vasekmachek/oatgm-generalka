import type { Client, Invoice, InvoiceItem } from "./types";

/** To, co potřebujeme z localStorage (v testech jde nahradit obyčejným objektem). */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const CLIENTS_KEY = "fakturka.klienti";
export const INVOICES_KEY = "fakturka.faktury";

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
const isString = (x: unknown): x is string => typeof x === "string";

function isClient(x: unknown): x is Client {
  return isObject(x) && isString(x.id) && isString(x.name) && isString(x.ico) && isString(x.address);
}

function isItem(x: unknown): x is InvoiceItem {
  return isObject(x) && isString(x.name) && typeof x.quantity === "number" && typeof x.unitPrice === "number";
}

function isInvoice(x: unknown): x is Invoice {
  return (
    isObject(x) &&
    isString(x.id) &&
    isString(x.number) &&
    isString(x.clientId) &&
    isString(x.issueDate) &&
    isString(x.dueDate) &&
    typeof x.paid === "boolean" &&
    Array.isArray(x.items) &&
    x.items.every(isItem)
  );
}

function readList<T>(store: KeyValueStore, key: string, guard: (x: unknown) => x is T): T[] {
  try {
    const raw = store.getItem(key);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(guard) : [];
  } catch {
    return [];
  }
}

export function loadClients(store: KeyValueStore): Client[] {
  return readList(store, CLIENTS_KEY, isClient);
}

export function saveClients(store: KeyValueStore, clients: Client[]): void {
  store.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

export function loadInvoices(store: KeyValueStore): Invoice[] {
  return readList(store, INVOICES_KEY, isInvoice);
}

export function saveInvoices(store: KeyValueStore, invoices: Invoice[]): void {
  store.setItem(INVOICES_KEY, JSON.stringify(invoices));
}
