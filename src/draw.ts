import type { Task } from "./tasks";

/**
 * Vylosuje jeden nesplněný úkol. Když žádný nezbývá, vrátí null.
 * `random` vrací číslo z intervalu <0, 1), stejně jako Math.random.
 */
export function drawTask(tasks: Task[], random: () => number = Math.random): Task | null {
  const open = tasks.filter((t) => !t.done);
  if (open.length === 0) return null;
  const index = Math.min(Math.floor(random() * open.length), open.length - 1);
  return open[index];
}
