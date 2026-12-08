import { describe, expect, it } from "vitest";
import { addDays, formatDateCz, isValidIsoDate, toIsoDate } from "../src/dates";

describe("data", () => {
  it("převede datum na RRRR-MM-DD", () => {
    expect(toIsoDate(new Date(2026, 11, 8))).toBe("2026-12-08");
  });

  it("přičte dny i přes konec roku", () => {
    expect(addDays("2026-12-08", 14)).toBe("2026-12-22");
    expect(addDays("2026-12-25", 14)).toBe("2027-01-08");
  });

  it("formátuje česky", () => {
    expect(formatDateCz("2026-03-05")).toBe("5. 3. 2026");
    expect(formatDateCz("nesmysl")).toBe("nesmysl");
  });

  it("pozná platné datum", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("")).toBe(false);
  });
});
