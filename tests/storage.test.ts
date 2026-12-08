import { describe, expect, it } from "vitest";
import { removeById } from "../src/collections";
import {
  CLIENTS_KEY,
  INVOICES_KEY,
  type KeyValueStore,
  loadClients,
  loadInvoices,
  saveClients,
  saveInvoices,
} from "../src/storage";
import type { Client, Invoice } from "../src/types";

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const client: Client = { id: "c1", name: "Pekárna", ico: "12345678", address: "Hlavní 1, Praha" };
const invoice: Invoice = {
  id: "i1",
  number: "2026-001",
  clientId: "c1",
  issueDate: "2026-12-08",
  dueDate: "2026-12-22",
  items: [
    { name: "Práce", quantity: 2, unitPrice: 500 },
    { name: "Materiál", quantity: 1, unitPrice: 300 },
  ],
  paid: true,
};

describe("ukládání do localStorage", () => {
  it("klient se po uložení a znovunačtení vrátí beze změny", () => {
    const store = memoryStore();
    saveClients(store, [client]);
    expect(loadClients(store)).toEqual([client]);
  });

  it("faktura se po uložení a znovunačtení vrátí beze změny", () => {
    const store = memoryStore();
    saveInvoices(store, [invoice]);
    expect(loadInvoices(store)).toEqual([invoice]);
  });

  it("součty se neukládají", () => {
    const store = memoryStore();
    saveInvoices(store, [invoice]);
    const raw = store.data.get(INVOICES_KEY)!;
    expect(raw).not.toContain("total");
    expect(raw).not.toContain("vat");
  });

  it("smazání faktury ji odstraní ze seznamu i z localStorage", () => {
    const store = memoryStore();
    const second = { ...invoice, id: "i2", number: "2026-002" };
    saveInvoices(store, [invoice, second]);
    const remaining = removeById(loadInvoices(store), "i1");
    saveInvoices(store, remaining);
    expect(remaining).toEqual([second]);
    expect(loadInvoices(store)).toEqual([second]);
    expect(store.data.get(INVOICES_KEY)).not.toContain('"i1"');
  });

  it("bez uložených dat vrátí prázdné seznamy", () => {
    const store = memoryStore();
    expect(loadClients(store)).toEqual([]);
    expect(loadInvoices(store)).toEqual([]);
  });

  it("poškozená data nezpůsobí pád", () => {
    const store = memoryStore();
    store.setItem(CLIENTS_KEY, "{nesmysl");
    store.setItem(INVOICES_KEY, JSON.stringify([invoice, { id: 5 }, null]));
    expect(loadClients(store)).toEqual([]);
    expect(loadInvoices(store)).toEqual([invoice]);
  });
});
