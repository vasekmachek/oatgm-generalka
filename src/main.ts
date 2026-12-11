import "./style.css";
import { APP } from "./app";
import { addTask, countProgress, progressLabel, removeTask, toggleTask, type Task } from "./tasks";
import { drawTask } from "./draw";
import { randomPraise } from "./praise";
import { loadTasks, saveTasks } from "./storage";

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

const nameEl = $<HTMLHeadingElement>("#name");
const taglineEl = $<HTMLParagraphElement>("#tagline");
const progressEl = $<HTMLParagraphElement>("#progress");
const barFill = $<HTMLDivElement>("#bar-fill");
const form = $<HTMLFormElement>("#add-form");
const input = $<HTMLInputElement>("#task-input");
const drawBtn = $<HTMLButtonElement>("#draw-btn");
const drawCard = $<HTMLDivElement>("#draw-card");
const list = $<HTMLUListElement>("#task-list");
const emptyEl = $<HTMLParagraphElement>("#empty");
const toast = $<HTMLDivElement>("#toast");

nameEl.textContent = APP.name;
taglineEl.textContent = APP.tagline;
document.title = APP.name;

let tasks: Task[] = loadTasks(localStorage);
let drawnId: string | null = null;
let toastTimer: number | undefined;

function update(next: Task[]): void {
  tasks = next;
  saveTasks(localStorage, tasks);
  render();
}

function showToast(text: string): void {
  toast.textContent = text;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2500);
}

function renderDrawCard(): void {
  const drawn = tasks.find((t) => t.id === drawnId && !t.done);
  if (drawnId === null) {
    drawCard.hidden = true;
    return;
  }
  drawCard.hidden = false;
  drawCard.replaceChildren();
  const label = document.createElement("p");
  label.className = "draw-label";
  const text = document.createElement("p");
  text.className = "draw-text";
  if (drawn) {
    label.textContent = "Teď dělej tohle";
    text.textContent = drawn.text;
    drawCard.classList.remove("done");
  } else {
    label.textContent = tasks.length === 0 ? "Seznam je prázdný" : "Máš hotovo 🎉";
    text.textContent = tasks.length === 0 ? "Nejdřív si přidej nějaký úkol." : "Všechny úkoly jsou splněné.";
    drawCard.classList.add("done");
  }
  drawCard.append(label, text);
}

function render(): void {
  progressEl.textContent = progressLabel(tasks);
  const { done, total } = countProgress(tasks);
  barFill.style.width = total === 0 ? "0%" : `${Math.round((done / total) * 100)}%`;

  emptyEl.hidden = tasks.length > 0;
  list.replaceChildren(
    ...tasks.map((task) => {
      const li = document.createElement("li");
      li.className = "task";
      if (task.done) li.classList.add("is-done");
      if (task.id === drawnId && !task.done) li.classList.add("is-drawn");

      const label = document.createElement("label");
      label.className = "task-label";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = task.done;
      box.addEventListener("change", () => {
        const wasDone = task.done;
        update(toggleTask(tasks, task.id));
        if (!wasDone) showToast(randomPraise());
      });
      const span = document.createElement("span");
      span.textContent = task.text;
      label.append(box, span);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "task-delete";
      del.textContent = "✕";
      del.setAttribute("aria-label", `Smazat úkol: ${task.text}`);
      del.addEventListener("click", () => {
        if (drawnId === task.id) drawnId = null;
        update(removeTask(tasks, task.id));
        input.focus();
      });

      li.append(label, del);
      return li;
    }),
  );
  renderDrawCard();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const before = tasks.length;
  update(addTask(tasks, input.value));
  if (tasks.length > before) input.value = "";
  input.focus();
});

drawBtn.addEventListener("click", () => {
  const drawn = drawTask(tasks);
  drawnId = drawn ? drawn.id : "";
  render();
  drawCard.classList.remove("pop");
  void drawCard.offsetWidth;
  drawCard.classList.add("pop");
});

render();
