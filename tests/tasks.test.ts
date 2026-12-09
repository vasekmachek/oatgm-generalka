import { describe, expect, it } from "vitest";
import {
  addSubtask,
  addTask,
  cleanTitle,
  makeId,
  progress,
  progressLabel,
  progressPercent,
  removeSubtask,
  removeTask,
  toggleSubtask,
  toggleTask,
  type Task,
} from "../src/tasks";

function sample(): Task[] {
  let tasks = addTask([], "Seminárka z ekonomie", "t1");
  tasks = addTask(tasks, "Test z účetnictví", "t2");
  tasks = addSubtask(tasks, "t1", "Najít zdroje", "s1");
  tasks = addSubtask(tasks, "t1", "Napsat úvod", "s2");
  return tasks;
}

describe("přidání úkolu", () => {
  it("zařadí úkol do seznamu", () => {
    const tasks = addTask([], "Seminárka z ekonomie", "t1");
    expect(tasks).toEqual([{ id: "t1", title: "Seminárka z ekonomie", done: false, subtasks: [] }]);
  });

  it("nový úkol je nahoře", () => {
    expect(sample().map((t) => t.id)).toEqual(["t2", "t1"]);
  });

  it("prázdný název se nepřidá", () => {
    expect(addTask([], "")).toEqual([]);
    expect(addTask([], "    ")).toEqual([]);
  });

  it("ořízne mezery v názvu", () => {
    expect(cleanTitle("  Napsat   úvod ")).toBe("Napsat úvod");
    expect(cleanTitle(" ")).toBeNull();
  });

  it("generuje různá id", () => {
    expect(makeId()).not.toBe(makeId());
  });
});

describe("podúkoly", () => {
  it("uloží podúkol ke správnému úkolu", () => {
    const tasks = sample();
    const t1 = tasks.find((t) => t.id === "t1")!;
    const t2 = tasks.find((t) => t.id === "t2")!;
    expect(t1.subtasks.map((s) => s.title)).toEqual(["Najít zdroje", "Napsat úvod"]);
    expect(t2.subtasks).toEqual([]);
  });

  it("prázdný podúkol se nepřidá", () => {
    const tasks = sample();
    expect(addSubtask(tasks, "t1", "  ")).toBe(tasks);
  });

  it("nemění původní seznam", () => {
    const tasks = sample();
    addSubtask(tasks, "t2", "Projít sešit", "s9");
    expect(tasks.find((t) => t.id === "t2")!.subtasks).toEqual([]);
  });

  it("smaže jen jeden podúkol", () => {
    const tasks = removeSubtask(sample(), "t1", "s1");
    expect(tasks.find((t) => t.id === "t1")!.subtasks.map((s) => s.id)).toEqual(["s2"]);
  });
});

describe("odškrtávání a postup", () => {
  it("odškrtnutí podúkolu změní postup z 0/2 na 1/2", () => {
    let tasks = sample();
    const before = tasks.find((t) => t.id === "t1")!;
    expect(progressLabel(before)).toBe("0/2 hotovo");

    tasks = toggleSubtask(tasks, "t1", "s1");
    const after = tasks.find((t) => t.id === "t1")!;
    expect(progress(after)).toEqual({ done: 1, total: 2 });
    expect(progressLabel(after)).toBe("1/2 hotovo");
    expect(progressPercent(after)).toBe(50);
  });

  it("druhé odškrtnutí vrátí podúkol zpět", () => {
    let tasks = toggleSubtask(sample(), "t1", "s1");
    tasks = toggleSubtask(tasks, "t1", "s1");
    expect(progressLabel(tasks.find((t) => t.id === "t1")!)).toBe("0/2 hotovo");
  });

  it("odškrtne celý úkol", () => {
    const tasks = toggleTask(sample(), "t2");
    expect(tasks.find((t) => t.id === "t2")!.done).toBe(true);
    expect(tasks.find((t) => t.id === "t1")!.done).toBe(false);
  });

  it("úkol bez podúkolů má postup 0/0 a procenta podle stavu", () => {
    const t: Task = { id: "x", title: "X", done: false, subtasks: [] };
    expect(progressLabel(t)).toBe("0/0 hotovo");
    expect(progressPercent(t)).toBe(0);
    expect(progressPercent({ ...t, done: true })).toBe(100);
  });
});

describe("mazání", () => {
  it("smazání úkolu smaže i jeho podúkoly", () => {
    const tasks = removeTask(sample(), "t1");
    expect(tasks.map((t) => t.id)).toEqual(["t2"]);
    const allSubs = tasks.flatMap((t) => t.subtasks.map((s) => s.id));
    expect(allSubs).not.toContain("s1");
    expect(allSubs).not.toContain("s2");
  });
});
