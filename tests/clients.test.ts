import { describe, expect, it } from "vitest";
import {
  canDeleteClient,
  clientName,
  emptyClient,
  normalizeClient,
  sortClients,
  validateClient,
} from "../src/clients";
import type { Client, Invoice } from "../src/types";

const client: Client = { id: "c1", name: "Pekárna", ico: "12345678", address: "Hlavní 1, Praha" };

describe("klienti", () => {
  it("klient se jménem a platným IČO projde", () => {
    expect(validateClient(client)).toEqual([]);
  });

  it("klient bez jména neprojde", () => {
    expect(validateClient({ ...emptyClient("x") })).toContain("Doplň jméno klienta.");
  });

  it("IČO musí mít 8 číslic, ale může chybět", () => {
    expect(validateClient({ ...client, ico: "123" })).toContain("IČO má mít 8 číslic.");
    expect(validateClient({ ...client, ico: "" })).toEqual([]);
    expect(validateClient({ ...client, ico: "123 456 78" })).toEqual([]);
  });

  it("uklidí mezery", () => {
    expect(normalizeClient({ ...client, name: "  Pekárna ", ico: "123 456 78", address: " Praha " })).toEqual({
      ...client,
      address: "Praha",
    });
  });

  it("najde jméno podle id", () => {
    expect(clientName([client], "c1")).toBe("Pekárna");
    expect(clientName([client], "nic")).toBe("Neznámý klient");
  });

  it("klienta s fakturou nejde smazat", () => {
    const invoice = { clientId: "c1" } as Invoice;
    expect(canDeleteClient([invoice], "c1")).toBe(false);
    expect(canDeleteClient([invoice], "c2")).toBe(true);
  });

  it("řadí podle abecedy česky", () => {
    const names = sortClients([
      { ...client, name: "Čáp" },
      { ...client, name: "Bára" },
      { ...client, name: "Cyril" },
    ]).map((c) => c.name);
    expect(names).toEqual(["Bára", "Cyril", "Čáp"]);
  });
});
