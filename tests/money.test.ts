import { describe, expect, it } from "vitest";
import { computeTotals, formatCzk, itemTotal, numberToInput, parseAmount } from "../src/money";

const spaces = (s: string) => s.replace(/[\s  ]/g, " ");

describe("součty faktury", () => {
  it("2 × 500 Kč + 1 × 300 Kč dá základ 1 300, DPH 273 a celkem 1 573 Kč", () => {
    const totals = computeTotals([
      { name: "Práce", quantity: 2, unitPrice: 500 },
      { name: "Materiál", quantity: 1, unitPrice: 300 },
    ]);
    expect(totals).toEqual({ base: 1300, vat: 273, total: 1573 });
  });

  it("prázdný seznam dá nuly", () => {
    expect(computeTotals([])).toEqual({ base: 0, vat: 0, total: 0 });
  });

  it("počítá přesně i s haléři", () => {
    const totals = computeTotals([{ name: "A", quantity: 3, unitPrice: 0.1 }]);
    expect(totals.base).toBe(0.3);
    expect(totals.vat).toBe(0.06);
    expect(totals.total).toBe(0.36);
  });

  it("neplatná čísla se počítají jako nula", () => {
    expect(itemTotal({ name: "X", quantity: NaN, unitPrice: 100 })).toBe(0);
    expect(itemTotal({ name: "X", quantity: 1.5, unitPrice: 200 })).toBe(300);
  });
});

describe("formátování a čtení částek", () => {
  it("formátuje česky v korunách", () => {
    expect(spaces(formatCzk(1573))).toBe("1 573 Kč");
    expect(spaces(formatCzk(0.5))).toBe("0,5 Kč");
  });

  it("čte desetinnou čárku i mezery", () => {
    expect(parseAmount("1 250,50")).toBe(1250.5);
    expect(parseAmount("3")).toBe(3);
    expect(parseAmount("0.5")).toBe(0.5);
  });

  it("prázdný nebo nesmyslný text dá NaN", () => {
    expect(parseAmount("")).toBeNaN();
    expect(parseAmount("abc")).toBeNaN();
    expect(parseAmount("1,2,3")).toBeNaN();
  });

  it("číslo do políčka píše s čárkou a nulu nechá prázdnou", () => {
    expect(numberToInput(2.5)).toBe("2,5");
    expect(numberToInput(0)).toBe("");
    expect(numberToInput(NaN)).toBe("");
  });
});
