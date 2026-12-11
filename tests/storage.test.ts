import { describe, expect, it } from "vitest";
import { loadTasks, saveTasks, STORAGE_KEY, type SimpleStorage } from "../src/storage";
import type { Task } from "../src/tasks";

function fakeStorage(): SimpleStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

const tasks: Task[] = [
  { id: "a", text: "Účetnictví", done: false },
  { id: "b", text: "Obědy", done: true },
];

describe("ukládání do localStorage", () => {
  it("uloží úkoly pod jeden klíč jako JSON", () => {
    const s = fakeStorage();
    saveTasks(s, tasks);
    expect(JSON.parse(s.data.get(STORAGE_KEY)!)).toEqual(tasks);
  });

  it("po znovunačtení vrátí stejné úkoly", () => {
    const s = fakeStorage();
    saveTasks(s, tasks);
    expect(loadTasks(s)).toEqual(tasks);
  });

  it("bez uložených dat vrátí prázdný seznam", () => {
    expect(loadTasks(fakeStorage())).toEqual([]);
  });

  it("poškozená data nezpůsobí pád", () => {
    const s = fakeStorage();
    s.setItem(STORAGE_KEY, "{nesmysl");
    expect(loadTasks(s)).toEqual([]);
    s.setItem(STORAGE_KEY, JSON.stringify([{ id: 1 }, tasks[0], "x"]));
    expect(loadTasks(s)).toEqual([tasks[0]]);
  });

  it("chyba při ukládání aplikaci neshodí", () => {
    const broken: SimpleStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("plno");
      },
    };
    expect(() => saveTasks(broken, tasks)).not.toThrow();
  });
});
