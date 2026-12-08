import { describe, expect, it } from "vitest";
import type { KeyValueStore } from "../src/storage";
import { loadTheme, saveTheme, THEME_KEY, themeButtonIcon, themeButtonLabel, toggleTheme } from "../src/theme";

function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

describe("přepínání světlého a tmavého režimu", () => {
  it("bez uložené volby se řídí nastavením systému", () => {
    expect(loadTheme(memoryStore(), false)).toBe("light");
    expect(loadTheme(memoryStore(), true)).toBe("dark");
  });

  it("uložená volba má přednost před systémem", () => {
    expect(loadTheme(memoryStore({ [THEME_KEY]: "light" }), true)).toBe("light");
    expect(loadTheme(memoryStore({ [THEME_KEY]: "dark" }), false)).toBe("dark");
  });

  it("neplatná hodnota v úložišti se ignoruje", () => {
    expect(loadTheme(memoryStore({ [THEME_KEY]: "fialový" }), false)).toBe("light");
  });

  it("nedostupné úložiště nezpůsobí pád", () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error("zakázáno");
      },
      setItem: () => {},
    };
    expect(loadTheme(broken, true)).toBe("dark");
  });

  it("volba se uloží a po znovunačtení vrátí", () => {
    const store = memoryStore();
    saveTheme(store, "dark");
    expect(loadTheme(store, false)).toBe("dark");
    saveTheme(store, "light");
    expect(loadTheme(store, true)).toBe("light");
  });

  it("přepnutí střídá světlý a tmavý režim", () => {
    expect(toggleTheme("light")).toBe("dark");
    expect(toggleTheme("dark")).toBe("light");
    expect(toggleTheme(toggleTheme("light"))).toBe("light");
  });

  it("tlačítko říká, na co se přepne", () => {
    expect(themeButtonLabel("light")).toBe("Přepnout na tmavý režim");
    expect(themeButtonLabel("dark")).toBe("Přepnout na světlý režim");
    expect(themeButtonIcon("light")).toBe("🌙");
    expect(themeButtonIcon("dark")).toBe("☀️");
  });
});
