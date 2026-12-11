import { describe, expect, it } from "vitest";
import { addTask, MAX_TEXT_LENGTH, progressLabel, removeTask, toggleTask, type Task } from "../src/tasks";

const sample: Task[] = [
  { id: "a", text: "Účetnictví", done: false },
  { id: "b", text: "Vytisknout referát", done: true },
];

describe("přidání úkolu", () => {
  it("přidá úkol do seznamu jako nehotový", () => {
    const result = addTask([], "Zaplatit obědy", "x");
    expect(result).toEqual([{ id: "x", text: "Zaplatit obědy", done: false }]);
  });

  it("ořízne mezery kolem textu", () => {
    expect(addTask([], "   Referát  ", "x")[0].text).toBe("Referát");
  });

  it("prázdný text nepřidá", () => {
    expect(addTask(sample, "")).toBe(sample);
    expect(addTask(sample, "    ")).toBe(sample);
  });

  it("příliš dlouhý text zkrátí", () => {
    expect(addTask([], "a".repeat(500), "x")[0].text.length).toBe(MAX_TEXT_LENGTH);
  });

  it("nemění původní pole", () => {
    addTask(sample, "Nový", "c");
    expect(sample).toHaveLength(2);
  });

  it("bez zadaného id vytvoří různá id", () => {
    const list = addTask(addTask([], "A"), "B");
    expect(list[0].id).not.toBe(list[1].id);
  });
});

describe("odškrtnutí a smazání", () => {
  it("odškrtnutí změní úkol na hotový", () => {
    expect(toggleTask(sample, "a").find((t) => t.id === "a")!.done).toBe(true);
  });

  it("druhé odškrtnutí vrátí úkol zpět", () => {
    expect(toggleTask(sample, "b").find((t) => t.id === "b")!.done).toBe(false);
  });

  it("smazání úkol odstraní", () => {
    const result = removeTask(sample, "a");
    expect(result.map((t) => t.id)).toEqual(["b"]);
  });

  it("počítadlo ukáže hotové z celkových", () => {
    expect(progressLabel(sample)).toBe("Hotovo 1 z 2");
    expect(progressLabel([])).toBe("Hotovo 0 z 0");
  });
});
