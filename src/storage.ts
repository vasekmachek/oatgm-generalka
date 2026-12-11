import type { Task } from "./tasks";

/** Klíč v localStorage, pod kterým jsou uložené úkoly. */
export const STORAGE_KEY = "losovaci-ukolnicek:ukoly";

/** Stačí nám tahle část rozhraní Storage (snadno se podvrhne v testech). */
export type SimpleStorage = Pick<Storage, "getItem" | "setItem">;

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.text === "string" && typeof v.done === "boolean";
}

/** Uloží úkoly jako JSON. Chybu (plné úložiště) tiše ignoruje. */
export function saveTasks(storage: SimpleStorage, tasks: Task[]): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Úložiště není dostupné, aplikace poběží dál bez ukládání.
  }
}

/** Načte úkoly. Poškozená nebo chybějící data vrátí jako prázdný seznam. */
export function loadTasks(storage: SimpleStorage): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isTask) : [];
  } catch {
    return [];
  }
}
