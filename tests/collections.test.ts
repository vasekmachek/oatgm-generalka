import { describe, expect, it } from "vitest";
import { newId, pluralCz, removeById, upsertById } from "../src/collections";

describe("seznamy", () => {
  const list = [
    { id: "a", v: 1 },
    { id: "b", v: 2 },
  ];

  it("přidá nový prvek na konec", () => {
    expect(upsertById(list, { id: "c", v: 3 }).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });

  it("nahradí prvek se stejným id a původní seznam nezmění", () => {
    const updated = upsertById(list, { id: "a", v: 9 });
    expect(updated).toEqual([
      { id: "a", v: 9 },
      { id: "b", v: 2 },
    ]);
    expect(list[0].v).toBe(1);
  });

  it("odebere prvek podle id", () => {
    expect(removeById(list, "a")).toEqual([{ id: "b", v: 2 }]);
  });

  it("vytváří různá id", () => {
    expect(newId()).not.toBe(newId());
  });

  it("skloňuje česky", () => {
    const f = (n: number) => pluralCz(n, "faktura", "faktury", "faktur");
    expect([f(1), f(2), f(4), f(5), f(0)]).toEqual(["faktura", "faktury", "faktury", "faktur", "faktur"]);
  });
});
