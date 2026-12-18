import { test, expect } from "bun:test";
import { cagedShowcase } from "../src/lib/modeComparison";
import { MODE_INFO } from "../src/lib/caged";
import { modeFormula, modeShapeNotes } from "../src/lib/modeShapes";
import { TUNINGS } from "../src/lib/fretboard";

test("showcase maps all five actual chord forms into the selected modal collection", () => {
  for (let tonic = 0; tonic < 12; tonic++) for (const m of MODE_INFO) {
    const data = cagedShowcase(tonic, m.id);
    const pcs = modeFormula(m.id).map((f) => (tonic + f.semis) % 12);
    expect(data.forms.map((f) => f.position.form)).toEqual(["C", "A", "G", "E", "D"]);
    expect(new Set(data.notes.map((n) => `${n.string}:${n.fret}`)).size).toBe(data.notes.length);
    for (const f of data.forms) {
      expect(f.chord).not.toBeNull();
      f.chord!.shape.forEach((fret, s) => { if (fret !== null) expect(pcs).toContain((TUNINGS[0]!.strings[s]!.pc + fret) % 12); });
    }
  }
});

test("handover points are exact physical intersections, not merely matching note names", () => {
  for (let tonic = 0; tonic < 12; tonic++) for (const m of MODE_INFO) {
    const data = cagedShowcase(tonic, m.id);
    data.transitions.forEach((t, i) => {
      const a = modeShapeNotes(TUNINGS[0]!, tonic, m.id, data.forms[i]!.position);
      const b = modeShapeNotes(TUNINGS[0]!, tonic, m.id, data.forms[i + 1]!.position);
      const expected = a.filter((n) => b.some((p) => p.string === n.string && p.fret === n.fret));
      expect(t.shared.map((n) => `${n.string}:${n.fret}`).sort()).toEqual(expected.map((n) => `${n.string}:${n.fret}`).sort());
      expect(t.shift).toBeGreaterThan(0);
    });
  }
});