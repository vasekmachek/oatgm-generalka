import type { Client, Invoice } from "./types";

/** Prázdný klient pro formulář. */
export function emptyClient(id: string): Client {
  return { id, name: "", ico: "", address: "" };
}

/** Uklidí údaje klienta: ořízne mezery, z IČO odstraní mezery uvnitř. */
export function normalizeClient(client: Client): Client {
  return {
    ...client,
    name: client.name.trim(),
    ico: client.ico.replace(/\s/g, ""),
    address: client.address.trim(),
  };
}

/** Zkontroluje klienta. Vrací seznam chyb česky. */
export function validateClient(client: Client): string[] {
  const errors: string[] = [];
  if (client.name.trim() === "") errors.push("Doplň jméno klienta.");
  const ico = client.ico.replace(/\s/g, "");
  if (ico !== "" && !/^\d{8}$/.test(ico)) errors.push("IČO má mít 8 číslic.");
  return errors;
}

/** Jméno klienta podle id (u smazaného klienta náhradní text). */
export function clientName(clients: Client[], id: string): string {
  return clients.find((c) => c.id === id)?.name ?? "Neznámý klient";
}

/** Klienta jde smazat, jen když na něj nevede žádná faktura. */
export function canDeleteClient(invoices: Invoice[], clientId: string): boolean {
  return !invoices.some((inv) => inv.clientId === clientId);
}

/** Klienti seřazení podle jména. */
export function sortClients(clients: Client[]): Client[] {
  return [...clients].sort((a, b) => a.name.localeCompare(b.name, "cs"));
}
