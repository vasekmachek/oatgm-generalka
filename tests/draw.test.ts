import { describe, expect, it } from "vitest";
import { drawTask } from "../src/draw";
import type { Task } from "../src/tasks";

const tasks: Task[] = [
  { id: "a", text: "A", done: true },
  { id: "b", text: "B", done: false },
  { id: "c", text: "C", done: true },
  { id: "d", text: "D", done: false },
];

describe("losování úkolu", () => {
  it("vybírá jen z nesplněných úkolů", () => {
    for (let i = 0; i < 200; i++) {
      const drawn = drawTask(tasks);
      expect(drawn).not.toBeNull();
      expect(drawn!.done).toBe(false);
    }
  });

  it("pokryje všechny nesplněné úkoly", () => {
    expect(drawTask(tasks, () => 0)!.id).toBe("b");
    expect(drawTask(tasks, () => 0.99)!.id).toBe("d");
  });

  it("když nic nezbývá, vrátí null", () => {
    expect(drawTask(tasks.map((t) => ({ ...t, done: true })))).toBeNull();
    expect(drawTask([])).toBeNull();
  });
});
