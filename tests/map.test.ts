import { describe, expect, it } from "vitest";
import { buildMap, floorLabel, setFloor } from "../src/map";
import type { Classroom } from "../src/schedule";
import { STORAGE_KEY, loadClassrooms, saveClassrooms, type StorageLike } from "../src/store";

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

const monday850 = new Date(2026, 11, 7, 8, 50); // pondělí, 2. hodina
const sunday = new Date(2026, 11, 6, 8, 50);

const rooms: Classroom[] = [
  { id: "a", name: "U12 – IT", floor: 1, lessons: [{ day: 1, lesson: 2, subject: "Informatika" }] },
  { id: "b", name: "U3", floor: 1, lessons: [] },
  { id: "c", name: "Tělocvična", floor: 0, lessons: [] },
  { id: "d", name: "U20", lessons: [] },
];

describe("plánek školy", () => {
  it("popisky pater", () => {
    expect(floorLabel(0)).toBe("Přízemí");
    expect(floorLabel(2)).toBe("2. patro");
    expect(floorLabel(null)).toBe("Bez patra");
  });

  it("patra jdou shora dolů a učebny jsou ve správném patře", () => {
    const map = buildMap(rooms, monday850);
    expect(map.map((f) => f.label)).toEqual(["3. patro", "2. patro", "1. patro", "Přízemí", "Bez patra"]);
    expect(map[2].rooms.map((r) => r.id)).toEqual(["a", "b"]);
    expect(map[3].rooms.map((r) => r.id)).toEqual(["c"]);
    expect(map[4].rooms.map((r) => r.id)).toEqual(["d"]);
    expect(map[0].rooms).toEqual([]);
  });

  it("učebna ukáže, co se v ní právě učí, nebo volno", () => {
    const first = buildMap(rooms, monday850)[2].rooms;
    expect(first[0]).toEqual({ id: "a", name: "U12 – IT", subject: "Informatika", free: false });
    expect(first[1].free).toBe(true);
  });

  it("o víkendu je všechno volné", () => {
    const all = buildMap(rooms, sunday).flatMap((f) => f.rooms);
    expect(all.every((r) => r.free)).toBe(true);
  });

  it("bez nezařazených učeben chybí řádek Bez patra", () => {
    expect(buildMap(rooms.slice(0, 3), monday850)).toHaveLength(4);
  });

  it("nastavení a smazání patra se uloží", () => {
    const storage = memoryStorage();
    saveClassrooms(storage, setFloor(rooms, "d", 3));
    expect(loadClassrooms(storage).find((r) => r.id === "d")?.floor).toBe(3);

    const cleared = setFloor(loadClassrooms(storage), "d", null);
    expect("floor" in cleared.find((r) => r.id === "d")!).toBe(false);
  });

  it("neplatné patro nenastaví a z úložiště ho zahodí", () => {
    expect(setFloor(rooms, "a", 9)).toBe(rooms);
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify([{ id: "x", name: "U1", lessons: [], floor: "sklep" }]));
    expect(loadClassrooms(storage)).toEqual([{ id: "x", name: "U1", lessons: [] }]);
  });
});
