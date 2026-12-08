import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  addClassroom,
  addLesson,
  deleteClassroom,
  loadClassrooms,
  removeLesson,
  renameClassroom,
  saveClassrooms,
  type StorageLike,
} from "../src/store";

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe("učebny v localStorage", () => {
  it("bez dat vrátí prázdný seznam", () => {
    expect(loadClassrooms(memoryStorage())).toEqual([]);
  });

  it("přidání učebny se uloží a po načtení zůstane", () => {
    const storage = memoryStorage();
    saveClassrooms(storage, addClassroom([], "  U12 – IT ", "a"));
    expect(loadClassrooms(storage)).toEqual([{ id: "a", name: "U12 – IT", lessons: [] }]);
  });

  it("prázdný název nepřidá", () => {
    expect(addClassroom([], "   ", "a")).toEqual([]);
  });

  it("přejmenování se uloží", () => {
    const storage = memoryStorage();
    saveClassrooms(storage, addClassroom([], "U12", "a"));
    saveClassrooms(storage, renameClassroom(loadClassrooms(storage), "a", "U12 – IT"));
    expect(loadClassrooms(storage)[0].name).toBe("U12 – IT");
    expect(renameClassroom(loadClassrooms(storage), "a", " ")[0].name).toBe("U12 – IT");
  });

  it("smazání se uloží", () => {
    const storage = memoryStorage();
    let rooms = addClassroom(addClassroom([], "U1", "a"), "U2", "b");
    saveClassrooms(storage, rooms);
    rooms = deleteClassroom(loadClassrooms(storage), "a");
    saveClassrooms(storage, rooms);
    expect(loadClassrooms(storage).map((r) => r.id)).toEqual(["b"]);
  });

  it("přidání a smazání hodiny se uloží", () => {
    const storage = memoryStorage();
    let rooms = addClassroom([], "U12", "a");
    rooms = addLesson(rooms, "a", { day: 2, lesson: 3, subject: " Účetnictví " });
    rooms = addLesson(rooms, "a", { day: 1, lesson: 1, subject: "Ekonomika" });
    saveClassrooms(storage, rooms);
    expect(loadClassrooms(storage)[0].lessons).toEqual([
      { day: 2, lesson: 3, subject: "Účetnictví" },
      { day: 1, lesson: 1, subject: "Ekonomika" },
    ]);

    saveClassrooms(storage, removeLesson(loadClassrooms(storage), "a", 2, 3));
    expect(loadClassrooms(storage)[0].lessons).toEqual([{ day: 1, lesson: 1, subject: "Ekonomika" }]);
  });

  it("hodina ve stejném termínu nahradí starou", () => {
    let rooms = addClassroom([], "U12", "a");
    rooms = addLesson(rooms, "a", { day: 2, lesson: 3, subject: "Účetnictví" });
    rooms = addLesson(rooms, "a", { day: 2, lesson: 3, subject: "Právo" });
    expect(rooms[0].lessons).toEqual([{ day: 2, lesson: 3, subject: "Právo" }]);
  });

  it("neplatnou hodinu nepřidá", () => {
    const rooms = addClassroom([], "U12", "a");
    expect(addLesson(rooms, "a", { day: 6, lesson: 1, subject: "X" })).toBe(rooms);
    expect(addLesson(rooms, "a", { day: 1, lesson: 9, subject: "X" })).toBe(rooms);
    expect(addLesson(rooms, "a", { day: 1, lesson: 1, subject: "  " })).toBe(rooms);
  });

  it("poškozená data nezpůsobí pád", () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, "{nesmysl");
    expect(loadClassrooms(storage)).toEqual([]);
    storage.setItem(STORAGE_KEY, JSON.stringify([{ id: "a", name: "U1", lessons: [{ day: 9 }] }, 5]));
    expect(loadClassrooms(storage)).toEqual([{ id: "a", name: "U1", lessons: [] }]);
  });
});
