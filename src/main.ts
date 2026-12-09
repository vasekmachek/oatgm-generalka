import "./style.css";
import { APP } from "./app";
import { loadTasks, saveTasks } from "./storage";
import {
  addSubtask,
  addTask,
  progress,
  progressLabel,
  progressPercent,
  removeSubtask,
  removeTask,
  toggleSubtask,
  toggleTask,
  type Task,
} from "./tasks";

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

$("#name").textContent = APP.name;
$("#tagline").textContent = APP.tagline;
document.title = APP.name;

const form = $<HTMLFormElement>("#add-task");
const input = $<HTMLInputElement>("#new-task");
const list = $<HTMLUListElement>("#tasks");
const empty = $<HTMLDivElement>("#empty");

let tasks: Task[] = loadTasks(localStorage);

function update(next: Task[], focusKey?: string): void {
  tasks = next;
  saveTasks(localStorage, tasks);
  render(focusKey);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function checkbox(checked: boolean, label: string, key: string, onChange: () => void) {
  const box = el("input", { type: "checkbox", checked, className: "check" });
  box.setAttribute("aria-label", label);
  box.dataset.focus = key;
  box.addEventListener("change", onChange);
  return box;
}

function deleteButton(label: string, key: string, onClick: () => void) {
  const btn = el("button", { type: "button", className: "btn-delete", textContent: "✕" });
  btn.setAttribute("aria-label", label);
  btn.dataset.focus = key;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderTask(task: Task): HTMLLIElement {
  const p = progress(task);
  const allDone = p.total > 0 && p.done === p.total;

  const title = el("span", { className: "task-title", textContent: task.title });
  const head = el("div", { className: "task-head" }, [
    checkbox(task.done, `Hotovo: ${task.title}`, `t:${task.id}`, () =>
      update(toggleTask(tasks, task.id), `t:${task.id}`),
    ),
    title,
    deleteButton(`Smazat úkol ${task.title}`, `del:${task.id}`, () =>
      update(removeTask(tasks, task.id), "new"),
    ),
  ]);

  const bar = el("div", { className: "bar" }, [
    el("div", { className: "bar-fill" }),
  ]);
  (bar.firstChild as HTMLElement).style.width = `${progressPercent(task)}%`;
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", String(p.total));
  bar.setAttribute("aria-valuenow", String(p.done));
  bar.setAttribute("aria-label", `Postup: ${progressLabel(task)}`);

  const meta = el("div", { className: "task-meta" }, [
    bar,
    el("span", {
      className: "badge" + (allDone ? " badge-done" : ""),
      textContent: progressLabel(task),
    }),
  ]);

  const subs = el(
    "ul",
    { className: "subtasks" },
    task.subtasks.map((s) =>
      el("li", { className: "subtask" + (s.done ? " is-done" : "") }, [
        checkbox(s.done, `Hotovo: ${s.title}`, `s:${s.id}`, () =>
          update(toggleSubtask(tasks, task.id, s.id), `s:${s.id}`),
        ),
        el("span", { className: "subtask-title", textContent: s.title }),
        deleteButton(`Smazat krok ${s.title}`, `sdel:${s.id}`, () =>
          update(removeSubtask(tasks, task.id, s.id), `in:${task.id}`),
        ),
      ]),
    ),
  );

  const subInput = el("input", {
    type: "text",
    maxLength: 120,
    placeholder: "Přidat krok…",
    className: "sub-input",
  });
  subInput.setAttribute("aria-label", `Nový krok pro ${task.title}`);
  subInput.setAttribute("enterkeyhint", "done");
  subInput.dataset.focus = `in:${task.id}`;
  const subForm = el("form", { className: "add-sub", autocomplete: "off" }, [
    subInput,
    el("button", { type: "submit", className: "btn-secondary", textContent: "+" }),
  ]);
  subForm.lastElementChild!.setAttribute("aria-label", `Přidat krok k ${task.title}`);
  subForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!subInput.value.trim()) return;
    update(addSubtask(tasks, task.id, subInput.value), `in:${task.id}`);
  });

  return el("li", { className: "card" + (task.done ? " is-done" : "") }, [head, meta, subs, subForm]);
}

function render(focusKey?: string): void {
  list.replaceChildren(...tasks.map(renderTask));
  empty.hidden = tasks.length > 0;

  if (focusKey === "new") {
    input.focus();
  } else if (focusKey) {
    list.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focusKey)}"]`)?.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const next = addTask(tasks, input.value);
  if (next === tasks) {
    input.focus();
    return;
  }
  input.value = "";
  update(next, "new");
});

render();
