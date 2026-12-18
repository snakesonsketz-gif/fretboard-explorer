# Fret Lab Roadmap (authoritative priority order)

## Scoped Jam enhancement
- [x] Three pitch-class layers (scale, arpeggio-only, shared targets), persistent legend, overlapping/separate boards, and independently saved visibility. Validation: automated membership/layout tests and desktop/mobile browser checks.

Preserve all existing features (CAGED, customization, identifier, modes, playback, saving, tuning, fretboard, progression/song workspace, theory panels). Additive, connected theory functionality only. Never generate riffs, licks, solos, progressions or lyrics.

1. [x] CAGED Scale Positions — shape-labelled positions, legend, full scale mapped per shape (window ±1 fret), per-string degree map. Tested desktop+mobile.
   - [x] Selected-scale previews in every visible C/A/G/E/D position; root/chord/other-scale roles, custom alterations, and unchanged workspace settings. All 569 tests pass. Browser-checked at 1280, 595 and 390 px: all five forms, role markers, unchanged CAGED/range settings, Drop D, left-handed note labels, custom third alteration and Undo, root transposition; no page errors or overflow.
1b. [x] CAGED upgrade — real chord forms for minor/7th/maj7/m7/sus/6 ("Em-form: 0 2 2 0 0 0"), "Next shape" overlap line, mode view (shapes from the mode root or its parent major, home note listed, characteristic note underlined) and a short collapsible guide. Tests: tests/caged.test.ts.
1c. [x] CAGED gold handover lines (translucent gold line where one shape takes over from the next) · Course tab (/course) — 14-module songwriting & composition outline, progress and notes kept on the device, plan choice for the Modules 1–3 gap, copy-a-lesson-request button, tool links per module, Module 8 CAGED crosswalk. Teaching outline only: no generated riffs/progressions/lyrics. Tests: tests/course.test.ts.
2. [x] Ordered Scale Pathways — start degree, cyclic degree order, step badges, play button; vertical/horizontal/diagonal(3 strings × 3 notes). Diagonal is true 3-notes-per-string: the window only picks where the start note is found, later strings may drop below it; never skips a scale tone; stops (with a note) at the fret-range edge; moves an octave when an open-string start can't fit. Checked across every tuning, root, 5–8 note scale, start degree, string group and window (1.6M cases).
3. [x] Chord-to-Scale Overlay — chord tones (function colours), extensions (green, labelled 9/11/13, b3→#9 / b5→#11 over a chord that owns the letter), other scale tones (small grey: a half step above a guide tone). Scale view has an explicit "Over" chord: the scale's own chord (default) / the Chords-tab chord / off; CAGED scale & arpeggio layers and the Tensions panel use the same overlay. Fixed: scale view used to be coloured against a hidden Chords-tab chord. Tests: tests/overlay.test.ts.
4. [x] Mode Comparison — Mode Shapes selectable parallel/relative comparisons, side-by-side and overlap, pitch-class differences and degree changes; full C–A–G–E–D cycle option. Automated and browser validation tracked in this pass.
5. [ ] Connected Shape Navigator — move between positions without losing your place in the scale.
   - [x] Shapes: extra full-neck CAGED showcase with actual chord outlines, root anchors, ordered position selection and exact shared-fret handover points; existing comparisons retained.
6. [ ] Theory Propagation — custom alterations update every connected view consistently.
7. [ ] Voice-Leading Analyzer — track common tones and movement between chords.
8. [ ] Advanced Harmony Lab — upper structures, shell voicings, rootless chords, altered harmony.

# Master plan progress (Sequencer / Listen expansion)

Approved order: tests → tabs → shared timing engine → chord sequencer → drum sequencer → MIDI export → Listen mode → piano / practice history / polish. `v1-original` branch = the app before this work, untouched.

- [x] Test suite — `bun run test` (tests/ — outside src/, not part of the app build).
- [x] Tabs — Explore / Sequencer / Listen (src/components/AppShell.tsx).
- [x] Shared timing engine — src/lib/timeline.ts (pure: ticks @ 480 PPQ, time signatures, chord start ≠ duration, drum patterns that loop under longer chord parts, count-in, one event list for playback + MIDI) and src/lib/engine.ts (one Tone.js transport; lazy-loaded). Measured in Chromium: 0.000 ms event error, exact loop period, clean tempo changes.
- [x] Chord sequencer — /sequencer: palette from Explore "Save" + song chords + quick add; tap to place, drag to move, drag edge to resize, inspector (move/length presets/until next/repeat/swap/remove), undo, tempo (tap), time signature (chords keep bar positions), measures, snap grid incl. triplets, loop, count-in, click, strum, zoom/fit, saved sequences, import a Song-workspace song, auto-saved draft. Sequences are stored separately from songs (a timed arrangement vs. a song sheet) but use the same chord data and import songs.
- [x] Drum sequencer — grid under the chord timeline on the same clock: kick/snare/closed+open hat/clap/rim/toms (+ crash, ride, add/remove lanes); Hit/Accent/Soft/Erase tools, drag-paint with a mouse, tap on phones; own length (1–16 bars) and grid (beats/½/triplets/¼), loops under the chords (or is cut, with a note); mute/solo, volume, nudge a lane's hits earlier/later; your own sample per lane (IndexedDB, stays on the device); step playhead. No preset grooves (master plan: don't generate material). Not yet: open-hat choke, per-hit gate length.
- [x] MIDI export — src/lib/midi.ts from the same scheduleArrangement() events as playback: format 1, 480 PPQ, tempo + time signature, Chords (GM steel guitar, ch 1) and Drums (GM drum notes, ch 10), velocities kept, no click/count-in. Full / chords only / drums only. Verified with tests/midi.test.ts and independently with Python mido.
- [x] Listen mode — /listen, microphone in the same AudioContext as playback (timing is measured against the real beat). Three ways to practise: **Check a chord** (strum when ready), **To a click** (strum on every 1/2/4 beats), **Play along** (your sequencer arrangement; optional backing chords/drums — headphones advised). Each strum gets four scores: **Accuracy** (each chord note heard / missing / couldn't tell, plus wrong extra notes), **Clarity** (buzz/noise above the room), **Ring-out** (how long the notes sustain; flags a note that dies early), **Timing** (ms early/late). Latency calibration (8 strums on the click), session list + averages, practice history (on this device). DSP: src/lib/listen/ (dsp.ts, score.ts, session.ts, capture.ts), Meyda for the spectrum; tests/listen.test.ts streams a synthetic Karplus-Strong guitar (tests/helpers/guitar.ts) through the same code.
  - Measured on the synthetic guitar: 0 false "wrong note" on 288 clean strums; 76% of wrong notes caught (86% incl. "maybe"); 411/411 strums detected, 0 false; onset timing ≤ 1 ms.
  - "Unsure" is never counted as wrong: a note hidden under another note's overtones, or too faint, is shown as "?" and left out of the score.
  - Limits: thresholds are calibrated on a simulated guitar — need real recordings (phone mic, clean + sloppy G/C/D, strumming to a click) to re-tune. Slow rolled chords (>15 ms between strings) can split. A dead note is only judged when the chord rang ≥ 0.9 s. Speakers + mic: the app's click can be heard; filtered, but headphones are better.
- [x] Phone app — Android APK built by GitHub on every push to main (.github/workflows/android.yml, Capacitor wrapper in mobile/), published at https://github.com/snakesonsketz-gif/fretboard-explorer/releases/download/android-latest/Fretlab.apk. The web version is installable too (manifest + icons: Add to Home Screen on Android and iPhone). Static build: `bun run build:mobile` (vite.mobile.config.ts — Lovable's build is unchanged). See mobile/README.md.
- [x] iPhone / iPad (home-screen web app) — install tip for iPhone/iPad visitors (Share → Add to Home Screen; Android visitors get the APK link; hidden once installed, in the Android app and in Lovable's preview). iOS audio: sound plays with the ringer switch on silent (navigator.audioSession "playback", "play-and-record" while Listen has the mic), and audio starts inside the tap (engine.unlock) because iOS blocks sound started after an await. Checked in WebKitGTK 2.52 (Safari's engine): no errors on Explore / Sequencer / Listen, mic capture works. Not yet tried on a real iPhone.
- [x] Develop tab (hidden until the **Dev mode** button in the header is switched on; also 5 taps on the logo, or open /develop) — Listen tuning lab for real guitars. Record takes (or add recordings from another app), label what was really played (clean / wrong note / muted string / buzz), see every strum's raw numbers against the threshold lines, move the thresholds and watch a scorecard (clean strums kept clean vs mistakes caught) update instantly, optionally use the tuned thresholds in Listen on that device, and export a .zip (WAVs + takes.json + thresholds.json) to retune the defaults. Scoring is now measure (slow DSP, once) + judge (thresholds, instant): src/lib/listen/score.ts, takes.ts, tuning.ts; tests/develop.test.ts. A muted note hidden under another note's overtone counts as unsure, not missed.
- [x] Develop: guided recording — 21 steps telling the player exactly what to play and how (clean open/barre/7th/soft/fast chords, wrong notes, muted strings, buzz), with a chord box, a live strum counter, a "Done — I played it" button, a found-vs-asked strum check with Redo, and Export & send at the end (src/lib/listen/collectPlan.ts; every step's notes checked in tests). Recordings are trimmed to the sound: each strum from just before it until it has rung out; the room-noise reading is taken from the quiet lead-in before trimming and stored with the take.
- [x] Develop: import takes — Bradley's Export & send .zip (text / email / AirDrop / Drive) loads on any other device via Develop → Import takes: WAVs, labels, guided steps and room readings come back exactly; stored or deflated zips; duplicates skipped; imported takes are tagged and don't count as that device's own guided steps; his tuned thresholds are offered (never applied without a tap); each take downloads as a WAV.
- [ ] Song workspace play-through → shared engine (still on its own timer) · [ ] keep a fretboard voicing with saved chords · [ ] piano playback/conversion · [ ] open-hat choke, per-hit gate length · [ ] re-tune Listen on real recordings.

- 1d (build 56): Course lessons are now in-app (~55 lessons, all 14 modules) as visual cards, with "Copy for chat" per lesson and per module and a reading list per module. CAGED explanations use chips, step cards, a shape map and a mode-to-key grid instead of paragraphs. Lessons never contain riffs, progressions or lyrics.

- 1e (build 57): Instrument switch (Guitar / Bass 4 / Bass 5) in Explore with a Bass view showing what each bass note does to the chord. Course grows to 21 modules: added Drum Theory, Feel and Syncopation; How the Bass Changes the Music; Theory/Ear/Notation; Lyric Craft (craft only, never writes lyrics); Recording and Mixing; Instruments, Orchestration and Genre; Writing Process and Finishing.

- 1f (build 58): Every lesson (75) gained a deep layer: "Go deeper" long-form explanations, "Step by step" method and "Check yourself" Q&A. Copy-for-chat prompts ask the chat to go deep on those points.

## 1g. Genre sounds and guitar voices (build 59)
- Module 22 added: 11 lessons (blues, classic/hard rock, metal, alt/grunge, funk, bluegrass/country, neoclassical, how to study a guitarist, then 15 guitarist studies in three groups), each with a deep layer and sources.
- Paraphrased research only; no riffs, licks or progressions supplied.

## 1h. Guitarist studies (build 60)
- Module 23: 45 guitarist studies, one lesson each (story, rig, scales and harmony, touch, rhythm/band role, what set them apart), each with a deep layer, method and self-check. Replaces the three grouped lessons in module 22.
- Gear and technique details are paraphrased from memory plus research and should be fact-checked before being treated as authoritative.

## 1i — Jam: developing songs + multi-arpeggio colours (build 61)
- Jam has Free jam / Developing song modes. Songs save everything (chords, selections incl. every-chord layers, tempo, drums, layout, tuning, frets, labels) under a name, with notes, Save / Save as new, My songs (open, rename, duplicate, delete) and an unsaved-changes line. Free jam is parked and restored when you switch back.
- With two or more arpeggios visible each gets its own colour (first stays pink); notes shared by several are split into wedges; swatches, visible-selection buttons and the legend follow.
- Next: 1j, build 62.

## 1j — Progression builder (build 62)
- New "Prog" tab (/progression): pick key + mode (all 7-note scales), triads or sevenths; every diatonic chord shown with its roman numeral and job (tonic / subdominant / dominant, plus substitute, secondary-dominant notes); borrow chords from any mode or key (quick chips for parallel modes and the V / IV keys; shared chords dimmed); add any chord with optional slash bass; per-chord beats (stepper + presets), move, duplicate, remove, hear, play with click, type/copy as text.
- Transfer: send to Jam (adds the key's scale over every chord), to an Explore song (rounds to whole bars; the open song is saved to My songs first), and to the Sequencer (exact beats, drum pattern kept when bar length matches); bring a progression in from any of the three; Jam has an "Open in Progression builder" button; each chord can open in Explore.
- Next: 1k, build 63.

## 1k — Flatten / sharpen chords (build 63)
- Progression builder: ♭ and ♯ buttons on the selected chord move it a semitone (slash bass too); numeral and function update.
- Next: 1l, build 64.

## 1l — Change notes inside a chord (build 64)
- Progression builder: "Change notes" panel on the selected chord — flat/natural/sharp or leave out the 3rd, 5th, 7th, 9th, 11th, 13th. Results that match a known chord type use it (m + ♭5 = dim); others become custom chords ("x:" ids) named like C7(b5,#9) that Jam, Explore songs, the Sequencer and chord-name typing all understand. Jam's chord box no longer splits names on commas inside brackets.
- Next: 1m, build 65.

## 1m — Mode shapes: parallel modes vs CAGED (build 65)
- New "Shapes" tab (/modeshapes): pick a tonic and a mode, see the CAGED shape of its parent key next to the actual modal pattern (intervals from the tonic), fret offsets for all five shapes, the shapes laid along the neck, and a table of all seven parallel modes on that tonic. Choose which string the offset is measured from (default D).
- Tested over all 84 tonic × mode combinations: Ionian→D, Dorian→C, Mixolydian→G exact; Phrygian→A, Aeolian→E one fret off; Lydian→G (+2) and Locrian→C (+3) do not hold on the D string (closest: Lydian→A, Locrian→E −1). The existing CAGED system is untouched (only `FORMS` is now exported).
- Next: 1n, build 66.
- 1m follow-up: Shapes tab marks Lydian and Locrian "outside the pattern"; the other five run C, A, G, E, D in order of their step (tested).

- [x] CAGED "Shape only" outline + shapes list "From fret 1 up" order
