import { describe, expect, it } from "vitest";
import { BELLS, dayName, formatTime, lessonAtTime, nowStatus, schoolDay, toMinutes } from "../src/bells";

// 7. 12. 2026 je pondělí.
const at = (day: number, h: number, m: number) => new Date(2026, 11, 6 + day, h, m);

describe("časy zvonění", () => {
  it("mají 8 hodin, které jdou po sobě", () => {
    expect(BELLS.map((b) => b.lesson)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    for (let i = 1; i < BELLS.length; i++) {
      expect(toMinutes(BELLS[i].start)).toBeGreaterThanOrEqual(toMinutes(BELLS[i - 1].end));
    }
  });

  it("převede čas na minuty", () => {
    expect(toMinutes("8:50")).toBe(530);
  });

  it("8:50 je 2. hodina", () => {
    expect(lessonAtTime(at(1, 8, 50))).toBe(2);
  });

  it("pozná začátek a konec hodiny", () => {
    expect(lessonAtTime(at(1, 7, 55))).toBe(1);
    expect(lessonAtTime(at(1, 8, 39))).toBe(1);
    expect(lessonAtTime(at(1, 8, 40))).toBeNull();
    expect(lessonAtTime(at(1, 15, 14))).toBe(8);
  });

  it("o přestávce, před a po vyučování žádná hodina neběží", () => {
    expect(lessonAtTime(at(1, 9, 45))).toBeNull();
    expect(lessonAtTime(at(1, 7, 0))).toBeNull();
    expect(lessonAtTime(at(1, 16, 0))).toBeNull();
  });

  it("školní den je jen Po–Pá", () => {
    expect(schoolDay(at(1, 10, 0))).toBe(1);
    expect(schoolDay(at(5, 10, 0))).toBe(5);
    expect(schoolDay(at(6, 10, 0))).toBeNull();
    expect(schoolDay(at(7, 10, 0))).toBeNull();
  });

  it("popíše, co se právě děje", () => {
    expect(nowStatus(at(2, 8, 50))).toBe("2. hodina");
    expect(nowStatus(at(2, 9, 40))).toBe("Přestávka");
    expect(nowStatus(at(2, 7, 0))).toBe("Před vyučováním");
    expect(nowStatus(at(2, 15, 15))).toBe("Po vyučování");
    expect(nowStatus(at(6, 8, 50))).toBe("Víkend");
  });

  it("vypíše den a čas česky", () => {
    expect(dayName(at(2, 8, 5))).toBe("úterý");
    expect(formatTime(at(2, 8, 5))).toBe("8:05");
  });
});
