import { describe, expect, it } from "vitest";
import { FREE, sortLessons, subjectAt, subjectNow, type Classroom } from "../src/schedule";

// 7. 12. 2026 je pondělí.
const at = (day: number, h: number, m: number) => new Date(2026, 11, 6 + day, h, m);

const room: Classroom = {
  id: "a",
  name: "U12 – IT",
  lessons: [
    { day: 2, lesson: 3, subject: "Účetnictví" },
    { day: 1, lesson: 2, subject: "Informatika" },
  ],
};

describe("co se v učebně učí", () => {
  it("ukáže předmět pro daný den a hodinu", () => {
    expect(subjectAt(room, 2, 3)).toBe("Účetnictví");
  });

  it("jinak napíše volno", () => {
    expect(subjectAt(room, 2, 4)).toBe(FREE);
    expect(subjectAt(room, 3, 3)).toBe(FREE);
    expect(subjectAt(room, null, 3)).toBe(FREE);
    expect(subjectAt(room, 2, null)).toBe(FREE);
    expect(FREE).toBe("volno");
  });

  it("podle aktuálního času ukáže správný předmět", () => {
    expect(subjectNow(room, at(1, 8, 50))).toBe("Informatika");
    expect(subjectNow(room, at(1, 8, 45))).toBe(FREE);
  });

  it("o víkendu je volno ve všech učebnách", () => {
    const full: Classroom = {
      id: "b",
      name: "Plná",
      lessons: [1, 2, 3, 4, 5].flatMap((day) =>
        [1, 2, 3, 4, 5, 6, 7, 8].map((lesson) => ({ day, lesson, subject: "Matematika" })),
      ),
    };
    for (const r of [room, full]) {
      expect(subjectNow(r, at(6, 8, 50))).toBe(FREE);
      expect(subjectNow(r, at(7, 10, 0))).toBe(FREE);
    }
  });

  it("seřadí hodiny podle dne a čísla", () => {
    expect(sortLessons(room.lessons).map((l) => l.subject)).toEqual(["Informatika", "Účetnictví"]);
    expect(room.lessons[0].subject).toBe("Účetnictví");
  });
});
