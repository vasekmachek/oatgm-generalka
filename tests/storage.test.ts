import { describe, expect, it } from "vitest";
import { loadTasks, parseTasks, saveTasks, STORAGE_KEY, type KeyValueStore } from "../src/storage";
import { addSubtask, addTask, toggleSubtask } from "../src/tasks";

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}

describe("ukládání", () => {
  it("uloží data a po načtení zůstanou stejná", () => {
    const store = memoryStore();
    let tasks = addTask([], "Seminárka", "t1");
    tasks = addSubtask(tasks, "t1", "Najít zdroje", "s1");
    tasks = addSubtask(tasks, "t1", "Napsat úvod", "s2");
    tasks = toggleSubtask(tasks, "t1", "s2");

    saveTasks(store, tasks);
    expect(store.data.has(STORAGE_KEY)).toBe(true);
    expect(loadTasks(store)).toEqual(tasks);
  });

  it("prázdné úložiště vrátí prázdný seznam", () => {
    expect(loadTasks(memoryStore())).toEqual([]);
  });

  it("poškozená data nespadnou", () => {
    expect(parseTasks("{nesmysl")).toEqual([]);
    expect(parseTasks('{"a":1}')).toEqual([]);
    expect(parseTasks('[{"id":1},{"id":"a","title":"OK"}]')).toEqual([
      { id: "a", title: "OK", done: false, subtasks: [] },
    ]);
  });

  it("chyba úložiště aplikaci neshodí", () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error("zakázáno");
      },
      setItem: () => {
        throw new Error("plno");
      },
    };
    expect(() => saveTasks(broken, [])).not.toThrow();
    expect(loadTasks(broken)).toEqual([]);
  });
});
