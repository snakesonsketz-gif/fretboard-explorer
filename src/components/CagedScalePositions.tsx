import { CAGED_ORDER, type CagedPosition } from "@/lib/caged";
import { cagedScaleMap } from "@/lib/cagedScaleMap";
import type { Tuning } from "@/lib/fretboard";
import { pretty, spellDegree, type Degree, type Root } from "@/lib/theory";
import { Fretboard, type LabelMode } from "./Fretboard";

export function CagedScalePositions({ tuning, root, degrees, chord, positions, fretFrom, fretTo, leftHanded, labelMode, preferFlats, showAllNotes, altered, name }: {
  tuning: Tuning; root: Root; degrees: Degree[]; chord: Degree[]; positions: CagedPosition[];
  fretFrom: number; fretTo: number; leftHanded: boolean; labelMode: LabelMode;
  preferFlats: boolean; showAllNotes: boolean; altered?: Set<string> | undefined; name: string;
}) {
  return <section className="min-w-0 space-y-3" data-testid="caged-scale-positions" aria-label="Selected scale in every CAGED shape">
    <h3 className="text-sm font-semibold">{pretty(root.name)} {name} — scale in every CAGED shape</h3>
    <p className="text-xs text-muted-foreground">Your tuning, frets {fretFrom}–{fretTo}, handedness and labels stay unchanged. Letters name chord forms, not the scale root. Tap a note to hear it.</p>
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs" data-testid="scale-shapes-legend">
      <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-root" />Root ({pretty(root.name)})</span>
      <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-third" /><span className="h-3 w-3 rounded-full bg-fifth" /><span className="h-3 w-3 rounded-full bg-seventh" />Chord tones · function colors</span>
      <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-secondary ring-1 ring-muted-foreground" />Other scale tones · small grey dots</span>
    </div>
    <p className="text-xs text-muted-foreground">Chord reference: {chord.map((d) => `${pretty(d)}=${pretty(spellDegree(root, d))}`).join(" · ")}. Only notes belonging to the selected scale are highlighted.</p>
    {tuning.strings.length < 6 ? <p className="text-xs text-muted-foreground">CAGED requires at least six strings. Your instrument settings have not changed.</p> : CAGED_ORDER.map((form) => {
      const matches = positions.filter((p) => p.form === form);
      return <div key={form} className="min-w-0 space-y-2 rounded-md border border-border p-2" data-testid={`scale-shape-${form}`}>
        <h4 className="text-sm font-semibold">{form}-shape scale position{matches.length > 1 ? "s" : ""}</h4>
        {matches.length === 0 ? <p className="text-xs text-muted-foreground">No {form}-shape position inside your current fret range. Your range is unchanged.</p> : matches.map((position) => {
          const map = cagedScaleMap(tuning, root.pc, degrees, chord, position, fretFrom, fretTo);
          const roots = map.notes.filter((n) => n.role === "root").length;
          const chordNotes = map.notes.filter((n) => n.role === "chord").length;
          const other = map.notes.filter((n) => n.role === "scale").length;
          return <div key={position.from} className="min-w-0 space-y-1" data-testid={`scale-position-${form}-${position.from}`}>
            <p className="text-xs text-muted-foreground">Frets {map.window.from}–{map.window.to} · {roots} roots · {chordNotes} chord tones · {other} other scale tones</p>
            <Fretboard tuning={tuning} root={root} degrees={degrees} fretFrom={map.window.from} fretTo={map.window.to}
              leftHanded={leftHanded} labelMode={labelMode} preferFlats={preferFlats} showAllNotes={showAllNotes}
              overlay={map.overlay} altered={altered} />
          </div>;
        })}
      </div>;
    })}
  </section>;
}