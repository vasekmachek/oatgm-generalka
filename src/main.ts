// Napojení na stránku. Veškerá logika je v malých funkcích v ostatních souborech.
import "./style.css";
import { APP } from "./app";
import { canDeleteClient, clientName, emptyClient, normalizeClient, sortClients, validateClient } from "./clients";
import { newId, pluralCz, removeById, upsertById } from "./collections";
import { formatDateCz, toIsoDate } from "./dates";
import { h } from "./dom";
import {
  copyInvoice,
  createDraft,
  emptyItem,
  prepareInvoice,
  sortInvoices,
  togglePaid,
  unpaidSummary,
  validateInvoice,
} from "./invoices";
import { computeTotals, formatCzk, itemTotal, numberToInput, parseAmount, VAT_RATE } from "./money";
import { loadClients, loadInvoices, saveClients, saveInvoices } from "./storage";
import { loadTheme, saveTheme, type Theme, themeButtonIcon, themeButtonLabel, toggleTheme } from "./theme";
import type { Client, Invoice } from "./types";

type View =
  | { kind: "invoices" }
  | { kind: "invoice-form"; draft: Invoice; isNew: boolean }
  | { kind: "clients"; editing: Client; isNew: boolean };

const store = window.localStorage;
let clients = loadClients(store);
let invoices = loadInvoices(store);
let view: View = { kind: "invoices" };

const root = document.querySelector<HTMLElement>("#app")!;
const tabInvoices = document.querySelector<HTMLButtonElement>("#tab-invoices")!;
const tabClients = document.querySelector<HTMLButtonElement>("#tab-clients")!;

document.querySelector("#app-name")!.textContent = APP.name;
document.querySelector("#app-tagline")!.textContent = APP.tagline;
document.title = APP.name;

const themeToggle = document.querySelector<HTMLButtonElement>("#theme-toggle")!;
const themeIcon = document.querySelector<HTMLElement>("#theme-icon")!;
let theme = loadTheme(store, window.matchMedia("(prefers-color-scheme: dark)").matches);

function applyTheme(next: Theme): void {
  theme = next;
  document.documentElement.dataset.theme = next;
  themeToggle.setAttribute("aria-label", themeButtonLabel(next));
  themeToggle.title = themeButtonLabel(next);
  themeIcon.textContent = themeButtonIcon(next);
}

applyTheme(theme);
themeToggle.addEventListener("click", () => {
  applyTheme(toggleTheme(theme));
  saveTheme(store, theme);
});

tabInvoices.addEventListener("click", () => go({ kind: "invoices" }));
tabClients.addEventListener("click", () => go(clientsView()));

function clientsView(): View {
  return { kind: "clients", editing: emptyClient(newId()), isNew: true };
}

function go(next: View, focusSelector?: string): void {
  view = next;
  render();
  window.scrollTo({ top: 0 });
  const target = focusSelector ? root.querySelector<HTMLElement>(focusSelector) : null;
  (target ?? root).focus({ preventScroll: true });
}

function render(): void {
  const onInvoices = view.kind !== "clients";
  tabInvoices.setAttribute("aria-current", onInvoices ? "page" : "false");
  tabClients.setAttribute("aria-current", onInvoices ? "false" : "page");
  if (view.kind === "invoices") root.replaceChildren(renderInvoiceList());
  else if (view.kind === "invoice-form") root.replaceChildren(renderInvoiceForm(view.draft, view.isNew));
  else root.replaceChildren(renderClients(view.editing, view.isNew));
}

function errorBox(): HTMLDivElement {
  return h("div", { class: "errors", role: "alert", hidden: true });
}

function showErrors(box: HTMLElement, errors: string[]): void {
  box.hidden = errors.length === 0;
  box.replaceChildren(h("ul", {}, ...errors.map((e) => h("li", {}, e))));
}

function field(label: string, id: string, control: HTMLElement, extraClass = ""): HTMLElement {
  control.id = id;
  return h("div", { class: `field ${extraClass}` }, h("label", { for: id }, label), control);
}

/* ---------- Seznam faktur ---------- */

function renderInvoiceList(): HTMLElement {
  const { count, amount } = unpaidSummary(invoices);
  const summary = h(
    "section",
    { class: `hero ${count === 0 ? "hero-ok" : ""}`, "aria-label": "Přehled" },
    h("p", { class: "hero-label" }, count === 0 ? "Nikdo ti nic nedluží" : "Ještě ti dluží"),
    h("p", { class: "hero-amount" }, formatCzk(amount)),
    h(
      "p",
      { class: "hero-note" },
      count === 0
        ? "Všechny faktury jsou zaplacené."
        : `${count} ${pluralCz(count, "nezaplacená faktura", "nezaplacené faktury", "nezaplacených faktur")}`,
    ),
  );

  const newButton = h(
    "button",
    { type: "button", class: "btn btn-primary btn-block", onclick: () => openNewInvoice() },
    "+ Nová faktura",
  );

  let list: HTMLElement;
  if (invoices.length === 0) {
    list = h(
      "div",
      { class: "empty" },
      h("p", { class: "empty-title" }, "Zatím tu nejsou žádné faktury"),
      h(
        "p",
        {},
        clients.length === 0
          ? "Nejdřív si přidej klienta, pak mu vystav první fakturu."
          : "Klepni na „Nová faktura“ a vystav první.",
      ),
    );
  } else {
    list = h(
      "ul",
      { class: "cards", "aria-label": "Faktury" },
      ...sortInvoices(invoices).map((inv) => {
        const total = computeTotals(inv.items).total;
        return h(
          "li",
          { class: `card invoice-card ${inv.paid ? "is-paid" : ""}` },
          h(
            "button",
            {
              type: "button",
              class: "card-main",
              "aria-label": `Otevřít fakturu ${inv.number}, ${clientName(clients, inv.clientId)}`,
              onclick: () => go({ kind: "invoice-form", draft: copyInvoice(inv), isNew: false }, "#inv-client"),
            },
            h("span", { class: "card-number" }, inv.number),
            h("span", { class: "card-title" }, clientName(clients, inv.clientId)),
            h("span", { class: "card-sub" }, `Splatnost ${formatDateCz(inv.dueDate)}`),
          ),
          h(
            "div",
            { class: "card-side" },
            h("span", { class: "card-amount" }, formatCzk(total)),
            h(
              "button",
              {
                type: "button",
                class: `pill ${inv.paid ? "pill-paid" : "pill-unpaid"}`,
                "aria-pressed": inv.paid ? "true" : "false",
                "aria-label": `Faktura ${inv.number}: ${inv.paid ? "zaplaceno" : "nezaplaceno"}. Klepnutím přepneš.`,
                onclick: () => {
                  invoices = togglePaid(invoices, inv.id);
                  saveInvoices(store, invoices);
                  render();
                  root.querySelector<HTMLElement>(`[data-id="${inv.id}"]`)?.focus();
                },
                "data-id": inv.id,
              },
              inv.paid ? "✓ Zaplaceno" : "Nezaplaceno",
            ),
          ),
        );
      }),
    );
  }

  return h("div", { class: "view" }, summary, newButton, list);
}

function openNewInvoice(): void {
  if (clients.length === 0) {
    go(clientsView(), "#client-name");
    return;
  }
  go(
    { kind: "invoice-form", draft: createDraft(newId(), clients, invoices, toIsoDate(new Date())), isNew: true },
    "#inv-client",
  );
}

/* ---------- Formulář faktury ---------- */

function renderInvoiceForm(draft: Invoice, isNew: boolean): HTMLElement {
  const errors = errorBox();
  const itemsBox = h("div", { class: "items" });
  const baseOut = h("dd", {});
  const vatOut = h("dd", {});
  const totalOut = h("dd", { class: "total" });

  const updateSummary = () => {
    const t = computeTotals(draft.items);
    baseOut.textContent = formatCzk(t.base);
    vatOut.textContent = formatCzk(t.vat);
    totalOut.textContent = formatCzk(t.total);
  };

  const clientSelect = h(
    "select",
    { required: true, onchange: (e) => (draft.clientId = (e.target as HTMLSelectElement).value) },
    h("option", { value: "", selected: draft.clientId === "" }, "Vyber klienta…"),
    ...sortClients(clients).map((c) => h("option", { value: c.id, selected: c.id === draft.clientId }, c.name)),
  );
  const numberInput = h("input", {
    type: "text",
    value: draft.number,
    autocomplete: "off",
    oninput: (e) => (draft.number = (e.target as HTMLInputElement).value),
  });
  const issueInput = h("input", {
    type: "date",
    value: draft.issueDate,
    oninput: (e) => (draft.issueDate = (e.target as HTMLInputElement).value),
  });
  const dueInput = h("input", {
    type: "date",
    value: draft.dueDate,
    oninput: (e) => (draft.dueDate = (e.target as HTMLInputElement).value),
  });

  const renderItems = (focusIndex?: number) => {
    itemsBox.replaceChildren(
      ...draft.items.map((item, i) => {
        const lineTotal = h("output", { class: "line-total", "aria-live": "polite" }, formatCzk(itemTotal(item)));
        const refresh = () => {
          lineTotal.textContent = formatCzk(itemTotal(item));
          updateSummary();
        };
        const nameInput = h("input", {
          type: "text",
          value: item.name,
          placeholder: "např. Tvorba webu",
          oninput: (e) => {
            item.name = (e.target as HTMLInputElement).value;
          },
        });
        const qtyInput = h("input", {
          type: "text",
          inputmode: "decimal",
          value: numberToInput(item.quantity),
          placeholder: "1",
          oninput: (e) => {
            item.quantity = parseAmount((e.target as HTMLInputElement).value);
            refresh();
          },
        });
        const priceInput = h("input", {
          type: "text",
          inputmode: "decimal",
          value: numberToInput(item.unitPrice),
          placeholder: "0",
          oninput: (e) => {
            item.unitPrice = parseAmount((e.target as HTMLInputElement).value);
            refresh();
          },
        });
        const row = h(
          "fieldset",
          { class: "item" },
          h("legend", { class: "sr-only" }, `Položka ${i + 1}`),
          field("Název položky", `item-name-${i}`, nameInput, "item-name"),
          field("Počet", `item-qty-${i}`, qtyInput, "item-qty"),
          field("Cena za kus (Kč)", `item-price-${i}`, priceInput, "item-price"),
          h(
            "div",
            { class: "item-foot" },
            lineTotal,
            h(
              "button",
              {
                type: "button",
                class: "btn btn-ghost btn-small",
                "aria-label": `Odebrat položku ${i + 1}`,
                onclick: () => {
                  draft.items.splice(i, 1);
                  renderItems(Math.min(i, draft.items.length - 1));
                  updateSummary();
                },
              },
              "Odebrat",
            ),
          ),
        );
        if (i === focusIndex) queueMicrotask(() => nameInput.focus());
        return row;
      }),
    );
    if (draft.items.length === 0) {
      itemsBox.append(h("p", { class: "muted" }, "Žádné položky. Přidej aspoň jednu."));
    }
  };

  renderItems();
  updateSummary();

  const save = (e: Event) => {
    e.preventDefault();
    const prepared = prepareInvoice(draft);
    const problems = validateInvoice(prepared, clients, invoices);
    if (problems.length > 0) {
      showErrors(errors, problems);
      errors.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    invoices = upsertById(invoices, prepared);
    saveInvoices(store, invoices);
    go({ kind: "invoices" });
  };

  const remove = () => {
    if (!window.confirm(`Opravdu smazat fakturu ${draft.number}? Tohle nejde vrátit.`)) return;
    invoices = removeById(invoices, draft.id);
    saveInvoices(store, invoices);
    go({ kind: "invoices" });
  };

  const paidToggle = h("input", {
    type: "checkbox",
    checked: draft.paid,
    onchange: (e) => (draft.paid = (e.target as HTMLInputElement).checked),
  });

  return h(
    "form",
    { class: "view", novalidate: true, onsubmit: save },
    h(
      "div",
      { class: "view-head" },
      h(
        "button",
        { type: "button", class: "btn btn-ghost btn-small", onclick: () => go({ kind: "invoices" }) },
        "← Zpět",
      ),
      h("h2", {}, isNew ? "Nová faktura" : `Faktura ${draft.number}`),
    ),
    h(
      "section",
      { class: "panel" },
      field("Klient", "inv-client", clientSelect),
      h(
        "div",
        { class: "grid-3" },
        field("Číslo faktury", "inv-number", numberInput),
        field("Vystaveno", "inv-issue", issueInput),
        field("Splatnost", "inv-due", dueInput),
      ),
      h("label", { class: "check" }, paidToggle, " Zaplaceno"),
    ),
    h(
      "section",
      { class: "panel" },
      h("h3", {}, "Položky"),
      itemsBox,
      h(
        "button",
        {
          type: "button",
          class: "btn btn-secondary btn-block",
          onclick: () => {
            draft.items.push(emptyItem());
            renderItems(draft.items.length - 1);
          },
        },
        "+ Přidat položku",
      ),
    ),
    h(
      "section",
      { class: "panel summary-panel", "aria-label": "Souhrn" },
      h(
        "dl",
        { class: "summary" },
        h("dt", {}, "Základ"),
        baseOut,
        h("dt", {}, `DPH ${VAT_RATE} %`),
        vatOut,
        h("dt", { class: "total" }, "Celkem"),
        totalOut,
      ),
    ),
    errors,
    h(
      "div",
      { class: "actions" },
      h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Uložit fakturu"),
      !isNew &&
        h("button", { type: "button", class: "btn btn-danger btn-block", onclick: remove }, "Smazat fakturu"),
    ),
  );
}

/* ---------- Klienti ---------- */

function renderClients(editing: Client, isNew: boolean): HTMLElement {
  const errors = errorBox();
  const draft = { ...editing };

  const nameInput = h("input", {
    type: "text",
    value: draft.name,
    autocomplete: "organization",
    placeholder: "např. Pekárna U Nováků",
    oninput: (e) => (draft.name = (e.target as HTMLInputElement).value),
  });
  const icoInput = h("input", {
    type: "text",
    inputmode: "numeric",
    value: draft.ico,
    placeholder: "8 číslic",
    maxlength: 12,
    oninput: (e) => (draft.ico = (e.target as HTMLInputElement).value),
  });
  const addressInput = h("textarea", {
    rows: 2,
    placeholder: "Ulice, město, PSČ",
    oninput: (e) => (draft.address = (e.target as HTMLTextAreaElement).value),
  });
  addressInput.value = draft.address;

  const save = (e: Event) => {
    e.preventDefault();
    const problems = validateClient(draft);
    if (problems.length > 0) {
      showErrors(errors, problems);
      return;
    }
    clients = upsertById(clients, normalizeClient(draft));
    saveClients(store, clients);
    go(clientsView(), "#client-name");
  };

  const form = h(
    "form",
    { class: "panel", novalidate: true, onsubmit: save, "aria-labelledby": "client-form-title" },
    h("h2", { id: "client-form-title" }, isNew ? "Nový klient" : "Upravit klienta"),
    field("Jméno nebo firma", "client-name", nameInput),
    field("IČO (nepovinné)", "client-ico", icoInput),
    field("Adresa", "client-address", addressInput),
    errors,
    h(
      "div",
      { class: "actions actions-row" },
      h("button", { type: "submit", class: "btn btn-primary" }, isNew ? "Přidat klienta" : "Uložit změny"),
      !isNew &&
        h("button", { type: "button", class: "btn btn-ghost", onclick: () => go(clientsView()) }, "Zrušit"),
    ),
  );

  const list =
    clients.length === 0
      ? h(
          "div",
          { class: "empty" },
          h("p", { class: "empty-title" }, "Zatím žádní klienti"),
          h("p", {}, "Přidej prvního klienta formulářem výše."),
        )
      : h(
          "ul",
          { class: "cards", "aria-label": "Klienti" },
          ...sortClients(clients).map((c) =>
            h(
              "li",
              { class: `card client-card ${c.id === editing.id ? "is-editing" : ""}` },
              h(
                "div",
                { class: "card-body" },
                h("span", { class: "card-title" }, c.name),
                c.ico && h("span", { class: "card-sub" }, `IČO ${c.ico}`),
                c.address && h("span", { class: "card-sub" }, c.address),
              ),
              h(
                "div",
                { class: "card-buttons" },
                h(
                  "button",
                  {
                    type: "button",
                    class: "btn btn-secondary btn-small",
                    "aria-label": `Upravit klienta ${c.name}`,
                    onclick: () => go({ kind: "clients", editing: { ...c }, isNew: false }, "#client-name"),
                  },
                  "Upravit",
                ),
                h(
                  "button",
                  {
                    type: "button",
                    class: "btn btn-danger-ghost btn-small",
                    "aria-label": `Smazat klienta ${c.name}`,
                    onclick: () => {
                      if (!canDeleteClient(invoices, c.id)) {
                        window.alert("Tento klient má faktury. Nejdřív smaž jeho faktury, pak půjde smazat i klient.");
                        return;
                      }
                      if (!window.confirm(`Opravdu smazat klienta ${c.name}?`)) return;
                      clients = removeById(clients, c.id);
                      saveClients(store, clients);
                      go(clientsView());
                    },
                  },
                  "Smazat",
                ),
              ),
            ),
          ),
        );

  return h(
    "div",
    { class: "view" },
    form,
    h("h2", { class: "section-title" }, `Klienti (${clients.length})`),
    list,
  );
}

render();
