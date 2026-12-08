// Pevné časy zvonění a určení právě probíhající hodiny.

export interface Bell {
  lesson: number;
  start: string;
  end: string;
}

export const BELLS: Bell[] = [
  { lesson: 1, start: "7:55", end: "8:40" },
  { lesson: 2, start: "8:50", end: "9:35" },
  { lesson: 3, start: "9:55", end: "10:40" },
  { lesson: 4, start: "10:50", end: "11:35" },
  { lesson: 5, start: "11:45", end: "12:30" },
  { lesson: 6, start: "12:40", end: "13:25" },
  { lesson: 7, start: "13:35", end: "14:20" },
  { lesson: 8, start: "14:30", end: "15:15" },
];

export const DAY_SHORT = ["Po", "Út", "St", "Čt", "Pá"];
const DAY_FULL = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];

/** "8:50" → 530 minut od půlnoci. */
export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Číslo hodiny, která v daný čas běží, nebo null (přestávka, mimo vyučování). */
export function lessonAtTime(date: Date): number | null {
  const now = date.getHours() * 60 + date.getMinutes();
  const bell = BELLS.find((b) => now >= toMinutes(b.start) && now < toMinutes(b.end));
  return bell ? bell.lesson : null;
}

/** Školní den 1–5 (Po–Pá), o víkendu null. */
export function schoolDay(date: Date): number | null {
  const d = date.getDay();
  return d >= 1 && d <= 5 ? d : null;
}

/** Název dne, např. "úterý". */
export function dayName(date: Date): string {
  return DAY_FULL[date.getDay()];
}

/** Čas ve tvaru "8:05". */
export function formatTime(date: Date): string {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/** Krátký popis toho, co se právě děje ve škole. */
export function nowStatus(date: Date): string {
  if (schoolDay(date) === null) return "Víkend";
  const lesson = lessonAtTime(date);
  if (lesson !== null) return `${lesson}. hodina`;
  const now = date.getHours() * 60 + date.getMinutes();
  if (now < toMinutes(BELLS[0].start)) return "Před vyučováním";
  if (now >= toMinutes(BELLS[BELLS.length - 1].end)) return "Po vyučování";
  return "Přestávka";
}
