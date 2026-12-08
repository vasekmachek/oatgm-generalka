import "./style.css";
import { APP } from "./app";
import { BELLS, DAY_SHORT, dayName, formatTime, nowStatus } from "./bells";
import { FLOORS, buildMap, floorLabel, setFloor } from "./map";
import { FREE, sortLessons, subjectNow, type Classroom } from "./schedule";
import {
  addClassroom,
  addLesson,
  deleteClassroom,
  loadClassrooms,
  removeLesson,
  renameClassroom,
  saveClassrooms,
} from "./store";

const app = document.querySelector<HTMLElement>("#app")!;
document.querySelector("#name")!.textContent = APP.name;
document.querySelector("#tagline")!.textContent = APP.tagline;

let rooms: Classroom[] = loadClassrooms(localStorage);
let openId: string | null = null;
let view: "list" | "map" = "list";
let refreshLive: () => void = () => {};

function update(next: Classroom[]): void {
  rooms = next;
  saveClassrooms(localStorage, rooms);
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

type Props = Record<string, string | ((e: Event) => void)>;

function h(tag: string, props: Props = {}, ...children: (Node | string)[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "function") el.addEventListener(key, value);
    else if (key === "class") el.className = value;
    else el.setAttribute(key, value);
  }
  el.append(...children);
  return el;
}

function renderHeader(): void {
  const now = new Date();
  document.querySelector("#now-day")!.textContent = dayName(now);
  document.querySelector("#now-time")!.textContent = formatTime(now);
  document.querySelector("#now-status")!.textContent = nowStatus(now);
}

function badge(subject: string): HTMLElement {
  const free = subject === FREE;
  return h("span", { class: free ? "badge free" : "badge busy" }, free ? "Volno" : "Učí se");
}

// ---------- Hlavní obrazovka ----------

function renderCards(list: HTMLElement): void {
  const now = new Date();
  const focused = [...list.querySelectorAll(".card")].indexOf(document.activeElement as Element);
  list.replaceChildren(
    ...rooms.map((room) => {
      const subject = subjectNow(room, now);
      return h(
        "li",
        {},
        h(
          "button",
          { class: "card", type: "button", click: () => openRoom(room.id) },
          h("span", { class: "card-head" }, h("span", { class: "card-name" }, room.name), badge(subject)),
          h("span", { class: subject === FREE ? "card-subject muted" : "card-subject" }, subject === FREE ? "volno" : subject),
        ),
      );
    }),
  );
  if (focused >= 0) list.querySelectorAll<HTMLElement>(".card")[focused]?.focus();
}

function renderMap(box: HTMLElement): void {
  const now = new Date();
  const focusedId = (document.activeElement as HTMLElement | null)?.dataset.room;
  box.replaceChildren(
    ...buildMap(rooms, now).map((f) =>
      h(
        "div",
        { class: "floor", role: "group", "aria-label": f.label },
        h("span", { class: "floor-label" }, f.label),
        f.rooms.length
          ? h(
              "div",
              { class: "floor-rooms" },
              ...f.rooms.map((r) =>
                h(
                  "button",
                  {
                    class: r.free ? "tile free" : "tile busy",
                    type: "button",
                    "data-room": r.id,
                    "aria-label": `${r.name}: ${r.free ? "volno" : r.subject}`,
                    click: () => openRoom(r.id),
                  },
                  h("span", { class: "tile-name" }, r.name),
                  h("span", { class: "tile-subject" }, r.free ? "volno" : r.subject),
                ),
              ),
            )
          : h("span", { class: "floor-empty" }, "Žádná učebna"),
      ),
    ),
  );
  if (focusedId) box.querySelector<HTMLElement>(`[data-room="${CSS.escape(focusedId)}"]`)?.focus();
}

function viewToggle(): HTMLElement {
  const btn = (value: typeof view, text: string) =>
    h(
      "button",
      {
        type: "button",
        class: view === value ? "seg active" : "seg",
        "aria-pressed": String(view === value),
        click: () => {
          if (view === value) return;
          view = value;
          renderHome();
          document.querySelector<HTMLElement>(".seg.active")?.focus();
        },
      },
      text,
    );
  return h("div", { class: "toggle", role: "group", "aria-label": "Zobrazení" }, btn("list", "Seznam"), btn("map", "Plánek"));
}

function renderHome(): void {
  const list = h("ul", { class: "cards" });
  const building = h("div", { class: "building" });
  if (view === "map") {
    renderMap(building);
    refreshLive = () => renderMap(building);
  } else {
    renderCards(list);
    refreshLive = () => renderCards(list);
  }

  const input = h("input", {
    id: "new-room",
    name: "name",
    required: "",
    maxlength: "40",
    autocomplete: "off",
    placeholder: "např. U12 – IT",
  }) as HTMLInputElement;

  const form = h(
    "form",
    {
      class: "panel add-form",
      submit: (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        update(addClassroom(rooms, input.value, newId()));
        renderHome();
        document.querySelector<HTMLInputElement>("#new-room")?.focus();
      },
    },
    h("label", { for: "new-room" }, "Nová učebna"),
    h("div", { class: "row" }, input, h("button", { class: "primary", type: "submit" }, "Přidat")),
  );

  const empty = h(
    "p",
    { class: "empty" },
    "Zatím tu není žádná učebna. Přidej první a zadej do ní rozvrh.",
  );

  app.replaceChildren(
    h("div", { class: "home-head" }, h("h2", { class: "section-title" }, "Učebny"), rooms.length ? viewToggle() : ""),
    !rooms.length ? empty : view === "map" ? building : list,
    rooms.length && view === "map"
      ? h("p", { class: "hint" }, "Patro učebny nastavíš v jejím detailu.")
      : "",
    form,
  );
}

// ---------- Detail učebny ----------

function lessonOptions(): HTMLElement[] {
  return BELLS.map((b) => h("option", { value: String(b.lesson) }, `${b.lesson}. hodina (${b.start}–${b.end})`));
}

function renderDetail(room: Classroom): void {
  const nowLine = h("p", { class: "now-line" });
  const paintNow = () => {
    const s = subjectNow(room, new Date());
    nowLine.replaceChildren(badge(s), " ", s === FREE ? "Teď je tu volno." : `Teď: ${s}`);
  };
  paintNow();
  refreshLive = paintNow;

  const title = h("h2", { class: "detail-title", tabindex: "-1" }, room.name);

  // Rozvrh
  const lessons = sortLessons(room.lessons);
  const schedule = lessons.length
    ? h(
        "ul",
        { class: "lessons" },
        ...lessons.map((l) =>
          h(
            "li",
            {},
            h("span", { class: "slot" }, `${DAY_SHORT[l.day - 1]} · ${l.lesson}.`),
            h("span", { class: "subject" }, l.subject),
            h(
              "button",
              {
                class: "ghost small",
                type: "button",
                "aria-label": `Smazat ${l.subject}, ${DAY_SHORT[l.day - 1]} ${l.lesson}. hodina`,
                click: () => {
                  update(removeLesson(rooms, room.id, l.day, l.lesson));
                  openRoom(room.id, false);
                },
              },
              "Smazat",
            ),
          ),
        ),
      )
    : h("p", { class: "empty" }, "Rozvrh je prázdný. Přidej první hodinu níže.");

  // Přidání hodiny
  const daySelect = h(
    "select",
    { id: "lesson-day" },
    ...DAY_SHORT.map((d, i) => h("option", { value: String(i + 1) }, d)),
  ) as HTMLSelectElement;
  const lessonSelect = h("select", { id: "lesson-num" }, ...lessonOptions()) as HTMLSelectElement;
  const subjectInput = h("input", {
    id: "lesson-subject",
    required: "",
    maxlength: "40",
    autocomplete: "off",
    placeholder: "např. Účetnictví",
  }) as HTMLInputElement;

  const lessonForm = h(
    "form",
    {
      class: "panel",
      submit: (e) => {
        e.preventDefault();
        const day = Number(daySelect.value);
        const lesson = Number(lessonSelect.value);
        update(addLesson(rooms, room.id, { day, lesson, subject: subjectInput.value }));
        openRoom(room.id, false);
        // Ponechá vybraný den a posune hodinu, ať se rozvrh zadává rychle.
        document.querySelector<HTMLSelectElement>("#lesson-day")!.value = String(day);
        document.querySelector<HTMLSelectElement>("#lesson-num")!.value = String(Math.min(lesson + 1, 8));
        document.querySelector<HTMLInputElement>("#lesson-subject")!.focus();
      },
    },
    h("h3", {}, "Přidat hodinu"),
    h(
      "div",
      { class: "grid2" },
      h("div", { class: "field" }, h("label", { for: "lesson-day" }, "Den"), daySelect),
      h("div", { class: "field" }, h("label", { for: "lesson-num" }, "Hodina"), lessonSelect),
    ),
    h("div", { class: "field" }, h("label", { for: "lesson-subject" }, "Předmět"), subjectInput),
    h("button", { class: "primary wide", type: "submit" }, "Přidat do rozvrhu"),
  );

  // Přejmenování a smazání
  const renameInput = h("input", {
    id: "rename",
    required: "",
    maxlength: "40",
    autocomplete: "off",
    value: room.name,
  }) as HTMLInputElement;

  const floorSelect = h(
    "select",
    {
      id: "room-floor",
      change: () => {
        const v = floorSelect.value;
        update(setFloor(rooms, room.id, v === "" ? null : Number(v)));
      },
    },
    h("option", { value: "" }, "Nevybráno"),
    ...FLOORS.map((f) => h("option", { value: String(f) }, floorLabel(f))),
  ) as HTMLSelectElement;
  floorSelect.value = room.floor === undefined ? "" : String(room.floor);

  const settings = h(
    "form",
    {
      class: "panel",
      submit: (e) => {
        e.preventDefault();
        update(renameClassroom(rooms, room.id, renameInput.value));
        openRoom(room.id);
      },
    },
    h("h3", {}, "Upravit učebnu"),
    h("label", { for: "rename" }, "Název"),
    h("div", { class: "row" }, renameInput, h("button", { class: "secondary", type: "submit" }, "Přejmenovat")),
    h("div", { class: "field floor-field" }, h("label", { for: "room-floor" }, "Patro na plánku"), floorSelect),
    h(
      "button",
      {
        class: "danger wide",
        type: "button",
        click: () => {
          if (!confirm(`Opravdu smazat učebnu ${room.name} i s rozvrhem?`)) return;
          update(deleteClassroom(rooms, room.id));
          goHome();
        },
      },
      "Smazat učebnu",
    ),
  );

  app.replaceChildren(
    h("button", { class: "back", type: "button", click: goHome }, "← Zpět na učebny"),
    title,
    nowLine,
    h("section", { class: "panel" }, h("h3", {}, "Rozvrh"), schedule),
    lessonForm,
    settings,
  );
}

// ---------- Navigace ----------

function openRoom(id: string, focusTitle = true): void {
  const room = rooms.find((r) => r.id === id);
  if (!room) return goHome();
  openId = id;
  renderDetail(room);
  if (focusTitle) {
    window.scrollTo({ top: 0 });
    document.querySelector<HTMLElement>(".detail-title")?.focus();
  }
}

function goHome(): void {
  const wasOpen = openId;
  openId = null;
  renderHome();
  const idx = rooms.findIndex((r) => r.id === wasOpen);
  const cards = app.querySelectorAll<HTMLButtonElement>(".card");
  if (idx >= 0) cards[idx]?.focus();
  if (wasOpen) app.querySelector<HTMLElement>(`.tile[data-room="${CSS.escape(wasOpen)}"]`)?.focus();
}

renderHeader();
renderHome();
setInterval(() => {
  renderHeader();
  refreshLive();
}, 20_000);
