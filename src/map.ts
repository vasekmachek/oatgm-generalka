// Plánek školy: učebny rozdělené do pater a jestli jsou právě volné.
import { FREE, subjectNow, type Classroom } from "./schedule";

/** Patra budovy od přízemí nahoru. */
export const FLOORS = [0, 1, 2, 3] as const;

export function isFloor(x: unknown): x is number {
  return typeof x === "number" && (FLOORS as readonly number[]).includes(x);
}

export function floorLabel(floor: number | null): string {
  if (floor === null) return "Bez patra";
  return floor === 0 ? "Přízemí" : `${floor}. patro`;
}

export interface MapRoom {
  id: string;
  name: string;
  subject: string;
  free: boolean;
}

export interface MapFloor {
  floor: number | null;
  label: string;
  rooms: MapRoom[];
}

/**
 * Patra seřazená shora dolů (jako skutečná budova).
 * Všechna patra se ukážou vždy, řádek „Bez patra“ jen když je potřeba.
 */
export function buildMap(rooms: Classroom[], date: Date): MapFloor[] {
  const toMapRoom = (r: Classroom): MapRoom => {
    const subject = subjectNow(r, date);
    return { id: r.id, name: r.name, subject, free: subject === FREE };
  };
  const floors: MapFloor[] = [...FLOORS].reverse().map((floor) => ({
    floor,
    label: floorLabel(floor),
    rooms: rooms.filter((r) => r.floor === floor).map(toMapRoom),
  }));
  const unplaced = rooms.filter((r) => !isFloor(r.floor)).map(toMapRoom);
  if (unplaced.length) floors.push({ floor: null, label: floorLabel(null), rooms: unplaced });
  return floors;
}

/** Nastaví učebně patro; null patro smaže. */
export function setFloor(rooms: Classroom[], id: string, floor: number | null): Classroom[] {
  if (floor !== null && !isFloor(floor)) return rooms;
  return rooms.map((r) => {
    if (r.id !== id) return r;
    const { floor: _old, ...rest } = r;
    return floor === null ? rest : { ...rest, floor };
  });
}
