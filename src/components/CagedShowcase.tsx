import { useState } from "react";
import { Neck } from "./Neck";
import { cagedShowcase } from "@/lib/modeComparison";
import { tabTuning } from "@/lib/tabs/model";
import { cn } from "@/lib/utils";
import type { CagedForm } from "@/lib/caged";

const colors = ["var(--role-root)", "var(--role-third)", "var(--role-fifth)", "var(--role-seventh)", "var(--role-tension)"];
const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const strings = ["low E", "A", "D", "G", "B", "high E"];

export function CagedShowcase({ tonic, mode, modeName, onPick, onTap }: {
  tonic: number; mode: string; modeName: string; onPick: (form: CagedForm) => void; onTap: (s: number, f: number) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [shapeOnly, setShapeOnly] = useState(false);
  const data = cagedShowcase(tonic, mode);
  const tuning = tabTuning("standard");
  const active = data.forms[selected]!;
  const transition = data.transitions[Math.min(selected, 3)]!;
  const shared = new Set(transition.shared.map((n) => `${n.string}:${n.fret}`));
  const chordPoints = data.forms.flatMap((f) => (f.chord?.shape ?? []).flatMap((fret, s) => fret === null ? [] : [{ s, fret }]));
  const dots = data.notes.filter((n) => !shapeOnly || chordPoints.some((p) => p.s === n.string && p.fret === n.fret)).map((n) => ({
    s: n.string, fret: n.fret, label: n.label, tone: shared.has(`${n.string}:${n.fret}`) ? "both" as const : "a" as const, ring: n.isTonic,
  }));
  const pick = (i: number) => { setSelected(i); onPick(data.forms[i]!.position.form); };
  // Neck's fixed geometry for a six-string board beginning at the nut.
  const x = (f: number) => f === 0 ? 41 : 58 + (f - 0.5) * 46;
  const y = (s: number) => 14 + (5 - s) * 24;
  return <section className="panel min-w-0 space-y-3 p-3 sm:p-4" data-testid="caged-showcase" aria-label="Complete connected CAGED showcase">
    <h3 className="font-display text-lg font-black">Entire CAGED — positions & connections</h3>
    <p className="text-xs text-muted-foreground">{names[tonic]} {modeName} · chord forms of {names[data.parentPc]} major. Letters identify chord shapes, not five different keys. Outlines connect the actual chord fingering; split-color dots mark the shared scale notes at the selected handover. White rings mark the mode tonic.</p>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => pick((selected + 4) % 5)} className="rounded-md border border-border px-3 py-1.5 text-sm" aria-label="Previous showcase shape">←</button>
      {data.forms.map(({ position: p }, i) => <button type="button" key={p.form} onClick={() => pick(i)} aria-pressed={i === selected} aria-label={`Showcase ${p.form}-shape`} className={cn("rounded-md border px-3 py-1.5 text-sm font-semibold", i === selected ? "border-primary bg-primary/15" : "border-border")} style={{ borderBottomColor: colors[i], borderBottomWidth: 3 }}>{p.form} · {p.from}–{p.to}</button>)}
      <button type="button" onClick={() => pick((selected + 1) % 5)} className="rounded-md border border-border px-3 py-1.5 text-sm" aria-label="Next showcase shape">→</button>
      <button type="button" onClick={() => setShapeOnly((v) => !v)} aria-pressed={shapeOnly} className={cn("rounded-md border px-3 py-1.5 text-sm", shapeOnly ? "border-primary bg-primary/15" : "border-border")}>Chord outlines only</button>
    </div>
    <Neck midis={tuning.midis} names={tuning.names} from={0} to={Math.min(24, data.forms[4]!.position.to + 1)} dots={dots} onTap={onTap} testId="caged-showcase-neck" ariaLabel="All five connected CAGED forms on one neck">
      <g pointerEvents="none">
        {data.forms.map(({ position: p, chord }, i) => <g key={p.form} data-testid={`showcase-outline-${p.form}`}>
          <rect x={p.from === 0 ? 24 : x(p.from) - 23} y={4} width={(p.to - Math.max(1, p.from) + 1) * 46 + (p.from === 0 ? 34 : 0)} height={140} rx={6} fill={colors[i]} fillOpacity={i === selected ? 0.08 : 0.025} stroke={colors[i]} strokeOpacity={i === selected ? 0.9 : 0.35} strokeDasharray="5 4" />
          {chord && <polyline points={chord.shape.flatMap((f, s) => f === null ? [] : [`${x(f)},${y(s)}`]).join(" ")} fill="none" stroke={colors[i]} strokeWidth={i === selected ? 3 : 1.8} strokeOpacity={0.65} />}
          {chord?.shape.map((f, s) => f === null ? null : <circle key={s} cx={x(f)} cy={y(s)} r={13} fill="none" stroke={colors[i]} strokeWidth={i === selected ? 2.5 : 1.3} />)}
        </g>)}
        {transition.overlap && <g data-testid="showcase-handover"><line x1={x(transition.overlap.from) - 20} x2={x(transition.overlap.to) + 20} y1={153} y2={153} stroke="var(--primary)" strokeWidth={4} /><text x={(x(transition.overlap.from) + x(transition.overlap.to)) / 2} y={164} textAnchor="middle" fontSize={9} fill="var(--foreground)">{transition.from} → {transition.to}</text></g>}
      </g>
    </Neck>
    <p className="text-xs" data-testid="showcase-active">{active.position.form}-shape · root anchor: {strings[active.position.rootString]} string, fret {active.position.rootFret} · chord tab: {active.chord?.shape.map((f) => f ?? "x").join(" ") ?? "No standard chord form"} (low to high)</p>
    <div className="grid gap-2 sm:grid-cols-2" aria-label="CAGED handover points">
      {data.transitions.map((t, i) => <button key={t.from} type="button" onClick={() => pick(i)} aria-pressed={transition.from === t.from} className={cn("min-w-0 rounded-md border p-2 text-left text-xs", transition.from === t.from ? "border-primary bg-primary/10" : "border-border")} data-testid={`showcase-transition-${t.from}-${t.to}`}>
        <b>{t.from} → {t.to}</b> · position shift +{t.shift} frets
        <div className="text-muted-foreground">{t.overlap ? `Shared scale window: frets ${t.overlap.from}–${t.overlap.to}` : "No shared fret window"} · {t.shared.length} shared points</div>
        <div className="mt-1 break-words text-muted-foreground">{t.shared.map((n) => `${strings[n.string]}:${n.fret}`).join(" · ")}</div>
      </button>)}
    </div>
    <p className="text-xs text-muted-foreground">D continues into C one octave higher. The arrows wrap the showcase selection; they do not change the tonic, mode, comparison or anchor.</p>
  </section>;
}