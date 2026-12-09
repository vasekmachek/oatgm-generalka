// Čistá logika úkolů a podúkolů. Funkce nic nemění, vždy vrací nový seznam.

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  subtasks: Subtask[];
}

export interface Progress {
  done: number;
  total: number;
}

let counter = 0;

/** Vytvoří jednoznačné id (čas + pořadí, aby se neopakovalo ani při rychlém přidávání). */
export function makeId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}`;
}

/** Očistí název; vrátí null, když je prázdný. */
export function cleanTitle(title: string): string | null {
  const t = title.trim().replace(/\s+/g, " ");
  return t.length > 0 ? t : null;
}

/** Přidá úkol na začátek seznamu. Prázdný název se nepřidá. */
export function addTask(tasks: Task[], title: string, id: string = makeId()): Task[] {
  const t = cleanTitle(title);
  if (!t) return tasks;
  return [{ id, title: t, done: false, subtasks: [] }, ...tasks];
}

/** Přidá podúkol na konec úkolu s daným id. Prázdný název se nepřidá. */
export function addSubtask(
  tasks: Task[],
  taskId: string,
  title: string,
  id: string = makeId(),
): Task[] {
  const t = cleanTitle(title);
  if (!t) return tasks;
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, subtasks: [...task.subtasks, { id, title: t, done: false }] }
      : task,
  );
}

/** Přepne stav hotovo u úkolu. */
export function toggleTask(tasks: Task[], taskId: string): Task[] {
  return tasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task));
}

/** Přepne stav hotovo u podúkolu. */
export function toggleSubtask(tasks: Task[], taskId: string, subtaskId: string): Task[] {
  return tasks.map((task) =>
    task.id === taskId
      ? {
          ...task,
          subtasks: task.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
        }
      : task,
  );
}

/** Smaže úkol i se všemi jeho podúkoly. */
export function removeTask(tasks: Task[], taskId: string): Task[] {
  return tasks.filter((task) => task.id !== taskId);
}

/** Smaže jeden podúkol. */
export function removeSubtask(tasks: Task[], taskId: string, subtaskId: string): Task[] {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, subtasks: task.subtasks.filter((s) => s.id !== subtaskId) }
      : task,
  );
}

/** Kolik podúkolů je hotovo z kolika. */
export function progress(task: Task): Progress {
  return {
    done: task.subtasks.filter((s) => s.done).length,
    total: task.subtasks.length,
  };
}

/** Text postupu, např. „2/5 hotovo“. */
export function progressLabel(task: Task): string {
  const p = progress(task);
  return `${p.done}/${p.total} hotovo`;
}

/** Postup v procentech (0–100) pro ukazatel. */
export function progressPercent(task: Task): number {
  const p = progress(task);
  if (p.total === 0) return task.done ? 100 : 0;
  return Math.round((p.done / p.total) * 100);
}
