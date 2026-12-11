import { describe, expect, it } from "vitest";
import { PRAISES, randomPraise } from "../src/praise";

describe("náhodná pochvala", () => {
  it("má připravené hlášky", () => {
    expect(PRAISES.length).toBeGreaterThan(1);
  });

  it("vždy vrátí jednu z připravených hlášek", () => {
    for (let i = 0; i < 200; i++) {
      expect(PRAISES).toContain(randomPraise());
    }
  });

  it("funguje i na krajích náhody", () => {
    expect(randomPraise(() => 0)).toBe(PRAISES[0]);
    expect(randomPraise(() => 0.9999)).toBe(PRAISES[PRAISES.length - 1]);
  });
});
