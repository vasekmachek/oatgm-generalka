/** Přidá prvek na konec seznamu, nebo nahradí ten se stejným id. Vrací nový seznam. */
export function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const index = list.findIndex((x) => x.id === item.id);
  if (index === -1) return [...list, item];
  return list.map((x, i) => (i === index ? item : x));
}

/** Odebere prvek podle id. Vrací nový seznam. */
export function removeById<T extends { id: string }>(list: T[], id: string): T[] {
  return list.filter((x) => x.id !== id);
}

/** Nové náhodné id (funguje i bez zabezpečeného připojení). */
export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

/** Český tvar slova podle počtu: 1 faktura, 2 faktury, 5 faktur. */
export function pluralCz(count: number, one: string, few: string, many: string): string {
  const n = Math.abs(count);
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}
