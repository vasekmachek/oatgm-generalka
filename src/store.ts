// Úpravy seznamu učeben a ukládání do localStorage.
import type { Classroom, Lesson } from "./schedule";
import { isFloor } from "./map";

export const STORAGE_KEY = "kde-se-uci:ucebny";

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

function isLesson(x: unknown): x is Lesson {
  const l = x as Lesson;
  return (
    !!l &&
    Number.isInteger(l.day) && l.day >= 1 && l.day <= 5 &&
    Number.isInteger(l.lesson) && l.lesson >= 1 && l.lesson <= 8 &&
    typeof l.subject === "string"
  );
}

function isClassroom(x: unknown): x is Classroom {
  const r = x as Classroom;
  return !!r && typeof r.id === "string" && typeof r.name === "string" && Array.isArray(r.lessons);
}

/** Načte učebny; poškozená data přeskočí. */
export function loadClassrooms(storage: StorageLike): Classroom[] {
  try {
    const data: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter(isClassroom).map(({ floor, ...r }) => ({
      ...r,
      lessons: r.lessons.filter(isLesson),
      ...(isFloor(floor) ? { floor } : {}),
    }));
  } catch {
    return [];
  }
}

export function saveClassrooms(storage: StorageLike, rooms: Classroom[]): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(rooms));
}

export function addClassroom(rooms: Classroom[], name: string, id: string): Classroom[] {
  const clean = name.trim();
  if (!clean) return rooms;
  return [...rooms, { id, name: clean, lessons: [] }];
}

export function renameClassroom(rooms: Classroom[], id: string, name: string): Classroom[] {
  const clean = name.trim();
  if (!clean) return rooms;
  return rooms.map((r) => (r.id === id ? { ...r, name: clean } : r));
}

export function deleteClassroom(rooms: Classroom[], id: string): Classroom[] {
  return rooms.filter((r) => r.id !== id);
}

/** Přidá hodinu; když už ve stejný den a hodinu něco je, nahradí to. */
export function addLesson(rooms: Classroom[], id: string, lesson: Lesson): Classroom[] {
  const subject = lesson.subject.trim();
  if (!subject || !isLesson(lesson)) return rooms;
  return rooms.map((r) =>
    r.id === id
      ? {
          ...r,
          lessons: [
            ...r.lessons.filter((l) => !(l.day === lesson.day && l.lesson === lesson.lesson)),
            { day: lesson.day, lesson: lesson.lesson, subject },
          ],
        }
      : r,
  );
}

export function removeLesson(rooms: Classroom[], id: string, day: number, lesson: number): Classroom[] {
  return rooms.map((r) =>
    r.id === id
      ? { ...r, lessons: r.lessons.filter((l) => !(l.day === day && l.lesson === lesson)) }
      : r,
  );
}
