---
'@patricktabar/redrick-themes': minor
---

The 12-step contract is now a value you can read, and a theme reports how it bent.

`generateTheme` used to describe the step contract in twenty-seven `at(tone, step)` literals that nothing
outside the emitter could see. `STEP` is that table, exported, and the emitter now reads its numbers from
it — so the ramp a consumer paints and the ramp the generator resolves cannot disagree.

New exports:

- `bandMap(tone, scheme, family)` — twelve `BandChip`s for one ramp: the job each step backs, every job
  where a step carries several, the holes no token claims, and the block a grayscale family collapses
  into. `unassignedRuns` gives the holes as spans (`6–7` is one gap, not two), `unassignedSteps` flattens
  them, `jobOf` names a single token's job.
- `STEP`, `ROLE_STEP`, `RAMP_JOBS`, `stepFor`, `rampOf`, `resolveStep`, `NOT_RAMP_BACKED` — the table and
  the two functions that resolve a token through it, with the exemptions declared rather than implied.
- `resolveContrast(fg, bg, target)` — `ensureContrast`'s result, plus `deltaL`, `steps` and `settled`
  (`as-seeded` / `nudged` / `collapsed` / `stalled`). `ensureContrast` keeps its signature.
- `SURFACE_LADDER`, `TONES`, and the types `BandChip`, `StepRun`, `RampJob`, `StepRef`, `StepEntry`,
  `SurfaceRole`, `Tone`, `Nudge`, `ContrastResolution`, `ContrastSettle`.

Changed, additively:

- `GeneratedTheme.nudges` — every contrast-guarded token with how far it moved, probes that did not move
  included: "AA with nothing bent" and "AA because sixteen inks were bent into place" are different facts.
- `ContrastPair.fgValue` / `.bgValue` — the two colours, resolved. `fg` and `bg` stay the token paths, so a
  renderer that paints them gets a transparent swatch and no error.
- `ContrastPair.margin` — `ratio - required`, the number that actually varies across the shipped families.

No behaviour change: all 28 variants emit byte-identical `tokens` and `css` before and after.
