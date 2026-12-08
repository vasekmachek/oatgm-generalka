// Učebny, jejich rozvrh a co se v nich právě učí.
import { lessonAtTime, schoolDay } from "./bells";

export interface Lesson {
  day: number; // 1–5 (Po–Pá)
  lesson: number; // 1–8
  subject: string;
}

export interface Classroom {
  id: string;
  name: string;
  lessons: Lesson[];
  floor?: number; // 0 = přízemí, 1–3 = patra
}

export const FREE = "volno";

/** Předmět v učebně pro daný den a hodinu, jinak "volno". */
export function subjectAt(room: Classroom, day: number | null, lesson: number | null): string {
  if (day === null || lesson === null) return FREE;
  const found = room.lessons.find((l) => l.day === day && l.lesson === lesson);
  return found ? found.subject : FREE;
}

/** Co se v učebně učí právě teď. */
export function subjectNow(room: Classroom, date: Date): string {
  return subjectAt(room, schoolDay(date), lessonAtTime(date));
}

/** Hodiny seřazené podle dne a čísla hodiny. */
export function sortLessons(lessons: Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.day - b.day || a.lesson - b.lesson);
}
