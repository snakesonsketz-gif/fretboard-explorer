import { mapSetInWindow, scaleWindow, type CagedPosition } from "./caged";
import type { Tuning } from "./fretboard";
import { degreesToPitchClasses, type Degree, type OverlayRole } from "./theory";

/** Only scale members are mapped; chord membership supplies color, not extra notes. */
export function cagedScaleMap(tuning: Tuning, rootPc: number, scale: Degree[], chord: Degree[], position: CagedPosition, fretFrom: number, fretTo: number) {
  const window = scaleWindow(position, fretFrom, fretTo);
  const pcs = new Set(degreesToPitchClasses(scale).map((p) => (p + rootPc) % 12));
  const chordPcs = new Set(degreesToPitchClasses(chord).map((p) => (p + rootPc) % 12));
  const overlay = new Map<number, { role: OverlayRole; label: Degree }>();
  for (const d of scale) {
    const pc = (degreesToPitchClasses([d])[0]! + rootPc) % 12;
    overlay.set(pc, { role: chordPcs.has(pc) ? "chord" : "other", label: d });
  }
  const notes = mapSetInWindow(tuning, pcs, window.from, window.to).flat().map((n) => ({
    ...n, role: n.pc === rootPc ? "root" as const : chordPcs.has(n.pc) ? "chord" as const : "scale" as const,
  }));
  return { window, notes, overlay };
}