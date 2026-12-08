import type { KeyValueStore } from "./storage";

export type Theme = "light" | "dark";

export const THEME_KEY = "fakturka.rezim";

/** Uložený režim, jinak podle nastavení telefonu. */
export function loadTheme(store: KeyValueStore, systemPrefersDark: boolean): Theme {
  try {
    const saved = store.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage nemusí být dostupný, pak platí nastavení systému
  }
  return systemPrefersDark ? "dark" : "light";
}

export function saveTheme(store: KeyValueStore, theme: Theme): void {
  store.setItem(THEME_KEY, theme);
}

export function toggleTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

/** Popisek tlačítka: říká, na co se přepne. */
export function themeButtonLabel(theme: Theme): string {
  return theme === "dark" ? "Přepnout na světlý režim" : "Přepnout na tmavý režim";
}

/** Ikona tlačítka: ukazuje, na co se přepne. */
export function themeButtonIcon(theme: Theme): string {
  return theme === "dark" ? "☀️" : "🌙";
}
