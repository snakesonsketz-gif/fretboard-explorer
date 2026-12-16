import { modeFormula, modeRelations, type ModeFormRel } from "./modeShapes";

const pc = (n: number) => ((n % 12) + 12) % 12;

/** Compare pitch classes, never enharmonic display strings. */
export function compareModes(tonic: number, a: string, b: string, relative = false) {
  const parent = modeRelations(tonic, a)!.parentPc;
  const bParent = modeRelations(0, b)!.parentPc;
  const tonicB = relative ? pc(parent - bParent) : tonic;
  const notesA = modeFormula(a).map((f) => pc(tonic + f.semis));
  const notesB = modeFormula(b).map((f) => pc(tonicB + f.semis));
  return { tonicB, notesA, notesB,
    shared: notesA.filter((n) => notesB.includes(n)),
    onlyA: notesA.filter((n) => !notesB.includes(n)),
    onlyB: notesB.filter((n) => !notesA.includes(n)),
    degrees: modeFormula(a).map((f, i) => ({ a: f.label, b: modeFormula(b)[i]!.label })),
  };
}

/** One continuous cycle, beginning at the lowest C form, then A, G, E and D. */
export function fullCagedCycle(tonic: number, mode: string): ModeFormRel[] {
  let previous = -1;
  return modeRelations(tonic, mode)!.rels.map((r) => {
    let from = pc(r.from);
    while (from <= previous) from += 12;
    previous = from;
    const shift = from - r.from;
    return { ...r, from, to: r.to + shift, rootFret: r.rootFret + shift,
      usesOpen: from === 0, wrapped: shift > 0 };
  });
}