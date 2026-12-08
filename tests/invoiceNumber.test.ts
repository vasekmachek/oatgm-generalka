import { describe, expect, it } from "vitest";
import { nextInvoiceNumber } from "../src/invoiceNumber";

describe("číslo faktury", () => {
  it("první faktura roku je 2026-001", () => {
    expect(nextInvoiceNumber([], 2026)).toBe("2026-001");
  });

  it("samo se zvyšuje: 2026-001, 2026-002, …", () => {
    expect(nextInvoiceNumber(["2026-001"], 2026)).toBe("2026-002");
    expect(nextInvoiceNumber(["2026-001", "2026-002"], 2026)).toBe("2026-003");
  });

  it("navazuje na nejvyšší číslo, i když chybí mezery v řadě", () => {
    expect(nextInvoiceNumber(["2026-005", "2026-002"], 2026)).toBe("2026-006");
  });

  it("čísla z jiného roku a ručně psaná čísla ignoruje", () => {
    expect(nextInvoiceNumber(["2025-040", "faktura A"], 2026)).toBe("2026-001");
  });

  it("zvládne i víc než 999 faktur", () => {
    expect(nextInvoiceNumber(["2026-999"], 2026)).toBe("2026-1000");
  });
});
