import { expect, test } from "bun:test";
import { compareModes, fullCagedCycle } from "../src/lib/modeComparison";
import { MODE_INFO } from "../src/lib/caged";

test("C Phrygian vs Ionian highlights exactly b2, b3, b6, b7", () => {
  const c = compareModes(0, "phrygian", "ionian");
  expect(c.shared).toEqual([0, 5, 7]);
  expect(c.onlyA).toEqual([1, 3, 8, 10]);
  expect(c.onlyB).toEqual([2, 4, 9, 11]);
  expect(c.degrees.filter((d) => d.a !== d.b)).toEqual([
    { a: "b2", b: "2" }, { a: "b3", b: "3" }, { a: "b6", b: "6" }, { a: "b7", b: "7" },
  ]);
});
test("relative Phrygian and Ionian keep the same collection", () => {
  const c = compareModes(4, "phrygian", "ionian", true);
  expect(c.tonicB).toBe(0);
  expect(c.shared).toHaveLength(7);
  expect(c.onlyA).toEqual([]);
  expect(c.onlyB).toEqual([]);
});
test("every key and mode has a continuous playable C to D cycle", () => {
  for (let t = 0; t < 12; t++) for (const m of MODE_INFO) {
    const cycle = fullCagedCycle(t, m.id);
    expect(cycle.map((r) => r.form)).toEqual(["C", "A", "G", "E", "D"]);
    expect(cycle[0]!.from).toBeLessThan(12);
    cycle.forEach((r, i) => {
      expect(r.to).toBeLessThanOrEqual(24);
      expect(r.to).toBeGreaterThanOrEqual(r.from);
      if (i) expect(r.from).toBeGreaterThan(cycle[i - 1]!.from);
    });
  }
});