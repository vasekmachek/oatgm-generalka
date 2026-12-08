import { describe, expect, it } from "vitest";
import {
  copyInvoice,
  createDraft,
  prepareInvoice,
  sortInvoices,
  togglePaid,
  unpaidSummary,
  validateInvoice,
} from "../src/invoices";
import type { Client, Invoice } from "../src/types";

const client: Client = { id: "c1", name: "Pekárna", ico: "12345678", address: "Praha" };

function invoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: "i1",
    number: "2026-001",
    clientId: "c1",
    issueDate: "2026-12-08",
    dueDate: "2026-12-22",
    items: [{ name: "Práce", quantity: 2, unitPrice: 500 }],
    paid: false,
    ...overrides,
  };
}

describe("nová faktura", () => {
  it("doplní číslo, dnešní datum a splatnost za 14 dní", () => {
    const draft = createDraft("n", [client], [invoice()], "2026-12-08");
    expect(draft.number).toBe("2026-002");
    expect(draft.issueDate).toBe("2026-12-08");
    expect(draft.dueDate).toBe("2026-12-22");
    expect(draft.paid).toBe(false);
  });

  it("jediného klienta předvybere, při více klientech nechá výběr na tobě", () => {
    expect(createDraft("n", [client], [], "2026-12-08").clientId).toBe("c1");
    expect(createDraft("n", [client, { ...client, id: "c2" }], [], "2026-12-08").clientId).toBe("");
  });
});

describe("kontrola faktury", () => {
  it("správná faktura jde uložit", () => {
    expect(validateInvoice(invoice(), [client], [])).toEqual([]);
  });

  it("faktura bez klienta nejde uložit", () => {
    expect(validateInvoice(invoice({ clientId: "" }), [client], [])).toContain("Vyber klienta.");
    expect(validateInvoice(invoice({ clientId: "smazany" }), [client], [])).toContain("Vyber klienta.");
  });

  it("faktura bez položek nejde uložit", () => {
    expect(validateInvoice(invoice({ items: [] }), [client], [])).toContain("Přidej aspoň jednu položku.");
  });

  it("prázdné řádky se před uložením vyhodí, takže ani ty nestačí", () => {
    const prepared = prepareInvoice(invoice({ items: [{ name: "  ", quantity: 1, unitPrice: 0 }] }));
    expect(prepared.items).toEqual([]);
    expect(validateInvoice(prepared, [client], [])).toContain("Přidej aspoň jednu položku.");
  });

  it("hlídá název, počet a cenu položky", () => {
    const errors = validateInvoice(
      invoice({
        items: [
          { name: "", quantity: 1, unitPrice: 100 },
          { name: "A", quantity: 0, unitPrice: 100 },
          { name: "B", quantity: 1, unitPrice: NaN },
        ],
      }),
      [client],
      [],
    );
    expect(errors).toEqual([
      "Každá položka potřebuje název.",
      "Počet kusů musí být větší než nula.",
      "Cena za kus musí být číslo, nejméně 0.",
    ]);
  });

  it("splatnost nesmí být před vystavením", () => {
    expect(validateInvoice(invoice({ dueDate: "2026-12-01" }), [client], [])).toContain(
      "Splatnost nemůže být dřív než vystavení.",
    );
  });

  it("nepovolí dvě faktury se stejným číslem", () => {
    const other = invoice({ id: "i2" });
    expect(validateInvoice(invoice(), [client], [other])).toContain("Faktura s tímhle číslem už existuje.");
    expect(validateInvoice(invoice(), [client], [invoice()])).toEqual([]);
  });
});

describe("stav zaplaceno a seznam", () => {
  it("jedním přepnutím označí fakturu jako zaplacenou a zase zpět", () => {
    const once = togglePaid([invoice()], "i1");
    expect(once[0].paid).toBe(true);
    expect(togglePaid(once, "i1")[0].paid).toBe(false);
  });

  it("řadí nezaplacené nahoru, pak od nejnovější", () => {
    const sorted = sortInvoices([
      invoice({ id: "a", number: "2026-001" }),
      invoice({ id: "b", number: "2026-003", paid: true }),
      invoice({ id: "c", number: "2026-002" }),
    ]);
    expect(sorted.map((i) => i.id)).toEqual(["c", "a", "b"]);
  });

  it("sečte, kolik ti klienti dluží (s DPH)", () => {
    const summary = unpaidSummary([
      invoice({ id: "a" }),
      invoice({ id: "b", paid: true }),
      invoice({ id: "c", items: [{ name: "X", quantity: 1, unitPrice: 300 }] }),
    ]);
    expect(summary).toEqual({ count: 2, amount: 1210 + 363 });
  });

  it("kopie faktury jde měnit bez změny originálu", () => {
    const original = invoice();
    const copy = copyInvoice(original);
    copy.items[0].name = "Jiné";
    expect(original.items[0].name).toBe("Práce");
  });
});
