export interface Task {
  id: string;
  text: string;
  done: boolean;
}

/** Nejdelší povolený text úkolu. */
export const MAX_TEXT_LENGTH = 120;

/** Vytvoří jednoduché unikátní id. */
export function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Přidá úkol na konec seznamu. Prázdný text (i jen mezery) nepřidá. */
export function addTask(tasks: Task[], text: string, id: string = createId()): Task[] {
  const clean = text.trim().replace(/\s+/g, " ").slice(0, MAX_TEXT_LENGTH);
  if (clean.length === 0) return tasks;
  return [...tasks, { id, text: clean, done: false }];
}

/** Přepne úkol mezi hotovým a nehotovým. */
export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

/** Smaže úkol ze seznamu. */
export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((t) => t.id !== id);
}

/** Spočítá hotové a všechny úkoly. */
export function countProgress(tasks: Task[]): { done: number; total: number } {
  return { done: tasks.filter((t) => t.done).length, total: tasks.length };
}

/** Text počítadla do hlavičky. */
export function progressLabel(tasks: Task[]): string {
  const { done, total } = countProgress(tasks);
  return `Hotovo ${done} z ${total}`;
}
