// Ukládání úkolů do localStorage (jen v telefonu).
import type { Subtask, Task } from "./tasks";

export const STORAGE_KEY = "ukolnicek.tasks.v1";

/** Stačí nám tahle část rozhraní Storage, v testech se dá snadno nahradit. */
export type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function parseSubtask(v: unknown): Subtask | null {
  if (!isRecord(v) || typeof v.id !== "string" || typeof v.title !== "string") return null;
  return { id: v.id, title: v.title, done: v.done === true };
}

function parseTask(v: unknown): Task | null {
  if (!isRecord(v) || typeof v.id !== "string" || typeof v.title !== "string") return null;
  const subs = Array.isArray(v.subtasks) ? v.subtasks : [];
  return {
    id: v.id,
    title: v.title,
    done: v.done === true,
    subtasks: subs.map(parseSubtask).filter((s): s is Subtask => s !== null),
  };
}

/** Převede JSON text na seznam úkolů. Poškozená data vrátí jako prázdný seznam. */
export function parseTasks(json: string | null): Task[] {
  if (!json) return [];
  try {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return [];
    return data.map(parseTask).filter((t): t is Task => t !== null);
  } catch {
    return [];
  }
}

export function saveTasks(store: KeyValueStore, tasks: Task[]): void {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Plné nebo zakázané úložiště – aplikace poběží dál aspoň do zavření.
  }
}

export function loadTasks(store: KeyValueStore): Task[] {
  try {
    return parseTasks(store.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}
