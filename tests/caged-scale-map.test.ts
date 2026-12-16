import { expect, test } from "bun:test";
import { cagedPositions } from "../src/lib/caged";
import { cagedScaleMap } from "../src/lib/cagedScaleMap";
import { TUNINGS } from "../src/lib/fretboard";

test("each CAGED position maps the full scale with root/chord/other membership", () => {
  const tuning = TUNINGS[0]!;
  const scale = ["1", "2", "3", "4", "5", "6", "7"];
  for (const position of cagedPositions(tuning, 0)) {
    const map = cagedScaleMap(tuning, 0, scale, ["1", "3", "5", "7"], position, 0, 24);
    for (const n of map.notes) {
      expect([0, 2, 4, 5, 7, 9, 11]).toContain(n.pc);
      expect(n.role).toBe(n.pc === 0 ? "root" : [4, 7, 11].includes(n.pc) ? "chord" : "scale");
    }
    for (const [s, string] of tuning.strings.entries()) for (let f = map.window.from; f <= map.window.to; f++) {
      expect(map.notes.some((n) => n.string === s && n.fret === f)).toBe([0, 2, 4, 5, 7, 9, 11].includes((string.pc + f) % 12));
    }
  }
});
test("custom alterations and enharmonic equivalents propagate without adding chord-only pitches", () => {
  const tuning = TUNINGS[0]!;
  const position = cagedPositions(tuning, 0)[0]!;
  const map = cagedScaleMap(tuning, 0, ["1", "b3", "#4", "5"], ["1", "3", "b5", "7"], position, 0, 12);
  expect([...map.overlay.keys()]).toEqual([0, 3, 6, 7]);
  expect(map.overlay.get(6)?.role).toBe("chord");
  expect(map.notes.some((n) => [4, 11].includes(n.pc))).toBe(false);
});
test("tuning, clipped fret range and inputs remain intact", () => {
  for (const tuning of TUNINGS.filter((t) => t.strings.length >= 6)) {
    const position = cagedPositions(tuning, 2)[0]!;
    const input = JSON.stringify({ tuning, position });
    const map = cagedScaleMap(tuning, 2, ["1", "b3", "5"], ["1", "b3", "5"], position, position.from + 1, position.to);
    expect(map.window.from).toBe(position.from + 1);
    expect(map.window.to).toBe(position.to);
    expect(map.notes.every((n) => n.fret >= map.window.from && n.fret <= map.window.to && [2, 5, 9].includes(n.pc))).toBe(true);
    expect(JSON.stringify({ tuning, position })).toBe(input);
  }
});