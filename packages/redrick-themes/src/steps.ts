import { SURFACE_LADDER, type Scheme } from './palette.ts';

/**
 * The step table: which ramp step backs which token, and how.
 *
 * This is the single source of the 12-step contract. `emit.ts` reads its numbers from here instead of
 * naming a step inline, so the contract cannot be described one way in the generator and another way in
 * the studio's ramp strip — there is a test (`steps.test.ts`) that fails if a semantic token in the
 * generated output has no entry here.
 *
 * Two things make a flat `token → step` map wrong, and both are in the shipped families:
 *
 * - The tooltip pair is scheme-dependent: `neutral-6` is a raised panel in dark and `neutral-12` is an
 *   inverted surface in light. So a step may be a `{light, dark}` pair.
 * - `color.g.bg.*` do not name a step at all; they name a *role* on `SURFACE_LADDER`, which is itself
 *   per-scheme. So a step may be a ladder role.
 */

export const TONES = ['neutral', 'accent', 'danger', 'success', 'warning', 'info'] as const;
export type Tone = (typeof TONES)[number];

/** The four-level surface ladder, as roles rather than steps. */
export type SurfaceRole = keyof (typeof SURFACE_LADDER)['light'];

export type StepRef =
  | { kind: 'step'; step: number }
  | { kind: 'scheme'; light: number; dark: number }
  | { kind: 'ladder'; role: SurfaceRole };

/** A ramp: a concrete tone, or the tone the token is expanded over (`tone.{tone}.text`). */
export type RampRef = Tone | '{tone}';

export interface StepEntry {
  ramp: RampRef;
  step: StepRef;
  /**
   * `raw` copies the step. `contrast` nudges it until it clears `target` against `against`. `mix`
   * embeds the step in a `color-mix()` string — still ramp-backed, just not a colour of its own.
   */
  transform: 'raw' | 'contrast' | 'mix';
  against?: { ramp: RampRef; step: StepRef };
  target?: number;
  /** For `mix`: the percentage the step keeps in the `color-mix()` string. */
  mix?: number;
}

export const fixed = (step: number): StepRef => ({ kind: 'step', step });
export const perScheme = (light: number, dark: number): StepRef => ({ kind: 'scheme', light, dark });
export const onLadder = (role: SurfaceRole): StepRef => ({ kind: 'ladder', role });

const raw = (ramp: RampRef, step: StepRef): StepEntry => ({ ramp, step, transform: 'raw' });

const ink = (
  ramp: RampRef,
  step: StepRef,
  against: { ramp: RampRef; step: StepRef },
  target: number,
): StepEntry => ({ ramp, step, transform: 'contrast', against, target });

/**
 * Roles a tone ramp backs, per the 12-step contract. Moved here from `emit.ts` so the band map and the
 * emitter read the same six numbers.
 */
export const ROLE_STEP = {
  subtle: 3,
  'subtle-hover': 4,
  'border-quiet': 7,
  border: 8,
  solid: 9,
  'solid-hover': 10,
  'on-subtle': 10,
  text: 11,
} as const;

const CANVAS = onLadder('canvas');
const ACCENT_SOLID: { ramp: RampRef; step: StepRef } = { ramp: 'accent', step: fixed(9) };

/**
 * Every token the emitter derives from a ramp step. Keys carrying `{tone}` are expanded over each tone
 * by `stepFor`, so `tone.default.text` and `color.fg.danger` both resolve without 42 hand-written rows.
 */
export const STEP: Record<string, StepEntry> = {
  // Surfaces. `raised`/`surface`/`canvas`/`sunken`/`field` are ladder roles, not steps: the ladder is
  // per-scheme, and `field` deliberately coincides with `canvas` in both.
  'color.bg.canvas': raw('neutral', CANVAS),
  'color.bg.surface': raw('neutral', onLadder('surface')),
  'color.bg.raised': raw('neutral', onLadder('raised')),
  'color.bg.sunken': raw('neutral', onLadder('sunken')),
  'color.bg.field': raw('neutral', onLadder('field')),
  'color.bg.hover': raw('neutral', fixed(4)),
  'color.bg.active': raw('neutral', fixed(5)),

  // Ink. The targets are the contract: 7:1 body, 4.5:1 secondary, 3:1 large tertiary.
  'color.fg.default': ink('neutral', fixed(12), { ramp: 'neutral', step: CANVAS }, 7),
  'color.fg.muted': ink('neutral', fixed(11), { ramp: 'neutral', step: CANVAS }, 4.5),
  'color.fg.subtle': ink('neutral', fixed(9), { ramp: 'neutral', step: CANVAS }, 3),
  'color.fg.accent': ink('accent', fixed(11), { ramp: 'neutral', step: CANVAS }, 4.5),
  'color.fg.{tone}': ink('{tone}', fixed(11), { ramp: 'neutral', step: CANVAS }, 4.5),

  // Borders. `default` is the control boundary (3:1, WCAG 1.4.11); `strong` is drawn as text and audited
  // at 4.5 — it is the one bent token the nine audited pairs do not see.
  'color.border.subtle': raw('neutral', fixed(5)),
  'color.border.default': ink('neutral', fixed(8), { ramp: 'neutral', step: CANVAS }, 3),
  'color.border.strong': ink('neutral', fixed(9), { ramp: 'neutral', step: CANVAS }, 4.5),

  // The accent as a fill, and the ink that sits on it.
  'color.accent.bg': raw('accent', fixed(9)),
  'color.accent.bg-hover': raw('accent', fixed(10)),
  'color.accent.fg': ink('neutral', fixed(1), ACCENT_SOLID, 4.5),
  'color.fg.on-accent': ink('neutral', fixed(1), ACCENT_SOLID, 4.5),
  'color.focus.ring': ink('accent', fixed(8), { ramp: 'neutral', step: CANVAS }, 3),

  // The inverted pair. One ramp step each, but which one depends on the scheme.
  'color.tooltip.bg': raw('neutral', perScheme(12, 6)),
  'color.tooltip.fg': raw('neutral', perScheme(1, 12)),
  'color.overlay': { ramp: 'neutral', step: fixed(12), transform: 'mix', mix: 40 },

  // Tone roles and their label.
  'tone.{tone}.subtle': raw('{tone}', fixed(ROLE_STEP.subtle)),
  'tone.{tone}.subtle-hover': raw('{tone}', fixed(ROLE_STEP['subtle-hover'])),
  'tone.{tone}.border-quiet': raw('{tone}', fixed(ROLE_STEP['border-quiet'])),
  'tone.{tone}.border': raw('{tone}', fixed(ROLE_STEP.border)),
  'tone.{tone}.on-subtle': raw('{tone}', fixed(ROLE_STEP['on-subtle'])),
  'tone.{tone}.solid': raw('{tone}', fixed(ROLE_STEP.solid)),
  'tone.{tone}.solid-hover': raw('{tone}', fixed(ROLE_STEP['solid-hover'])),
  'tone.{tone}.text': raw('{tone}', fixed(ROLE_STEP.text)),
  'tone.{tone}.on-solid': ink('neutral', fixed(1), { ramp: '{tone}', step: fixed(9) }, 4.5),

  // Chart chrome. The categorical series is not here: it is synthesised off the accent hue.
  'chart.grid': raw('neutral', fixed(4)),
  'chart.axis': raw('neutral', fixed(8)),
  'chart.label': raw('neutral', fixed(11)),
  'chart.sequential-1': raw('accent', fixed(3)),
  'chart.sequential-2': raw('accent', fixed(5)),
  'chart.sequential-3': raw('accent', fixed(7)),
  'chart.sequential-4': raw('accent', fixed(9)),
  'chart.sequential-5': raw('accent', fixed(11)),
};

/**
 * The seed a grayscale family hands `supportFor` instead of a hue: the tenth step of the neutral ramp,
 * used as a *colour*, not as the backing of a token. Declared here so it is not the one step number left
 * loose in the emitter.
 */
export const SUPPORT_SEED_STEP = fixed(10);

/**
 * Tokens the step table cannot describe, each for a reason that is not "we did not get around to it".
 * The invariant test accepts these by name and nothing else.
 */
export const NOT_RAMP_BACKED: Record<string, string> = {
  'chart.categorical': 'synthesised off the accent hue (or the neutral ladder, grayscale) to hold 3:1',
  'color.support.10': 'the label colour: a hue rotated off the accent, not a step',
  'color.fg.label': 'aliases color.support.10 — a step only in a grayscale family',
  'color.selection':
    'aliases color.fg.default after its contrast nudge: a selection ring has to equal the ink it sits beside, so it owns no step',
};

const TEMPLATES = (): Array<[string, StepEntry]> =>
  Object.entries(STEP).filter(([key]) => key.includes('{tone}'));

/** Splits a token against a `{tone}` template key, returning the concrete tone or null. */
export function toneOfTemplate(key: string, token: string): Tone | null {
  const at = key.indexOf('{tone}');
  const prefix = key.slice(0, at);
  const suffix = key.slice(at + 6);
  if (!token.startsWith(prefix) || !token.endsWith(suffix)) return null;
  const tone = token.slice(prefix.length, token.length - suffix.length);
  return (TONES as readonly string[]).includes(tone) ? (tone as Tone) : null;
}

/** Expands `{tone}` in a template key and returns the entry plus the concrete tone it resolved to. */
export function stepFor(token: string): { entry: StepEntry; tone: Tone | null } {
  const direct = STEP[token];
  if (direct) return { entry: direct, tone: null };
  for (const [key, entry] of TEMPLATES()) {
    const tone = toneOfTemplate(key, token);
    if (tone) return { entry, tone };
  }
  throw new Error(`no step table entry for ${token}`);
}

/** The concrete ramp a token reads from, once `{tone}` has been substituted. */
export function rampOf(entry: StepEntry, tone: Tone | null): Tone {
  if (entry.ramp !== '{tone}') return entry.ramp;
  if (!tone) throw new Error('a templated entry needs its tone');
  return tone;
}

/** The concrete step, once the scheme and the surface ladder have been applied. */
export function resolveStep(step: StepRef, scheme: Scheme): number {
  if (step.kind === 'step') return step.step;
  if (step.kind === 'scheme') return step[scheme];
  return SURFACE_LADDER[scheme][step.role];
}

/**
 * The job vocabulary, **in priority order** — the order is the decision, not a detail.
 *
 * A chip carries one label and often several jobs, so something has to choose. Left to declaration order
 * the label was whatever token happened to sit first in `STEP`: move `color.fg.subtle` below
 * `tone.{tone}.solid` and neutral-9's label silently flipped from `ink-tertiary` to `solid`, with nothing
 * going red because the pinned row counts jobs, not names.
 *
 * The order runs the way the ramp was designed: surfaces, then fills, then ink, then the roles that
 * borrow a step for a purpose of their own (a border, a focus ring, a tooltip, a chart axis). A role that
 * is *about the step* beats a role that merely *uses* it — which is why accent-8 paints `border` and not
 * `focus`: the focus ring borrows the border step, it does not define it.
 */
export const RAMP_JOBS = [
  'canvas',
  'raised',
  'surface',
  'sunken',
  'field',
  'hover',
  'active',
  'subtle',
  'subtle-hover',
  'border-subtle',
  'ink-strong',
  'ink',
  'ink-tertiary',
  'on-solid',
  'solid',
  'solid-hover',
  'border',
  'focus',
  'tooltip',
  'chart',
  'unassigned',
] as const;

export type RampJob = (typeof RAMP_JOBS)[number];

const PRIORITY = new Map<string, number>(RAMP_JOBS.map((job, index) => [job, index]));

export interface BandChip {
  step: number;
  /** The job to paint. Always defined: `unassigned` is a fact about our contract, not a missing value. */
  job: RampJob;
  /** Primary first. More than one means the step carries more than one job — a collision, not an error. */
  jobs: RampJob[];
  /**
   * Grayscale accent only: steps 8–12 are one ink, so the strip paints one block instead of five.
   *
   * The block is a **run**, like a hole: one cell, one caption. The caption is the job at the alias step
   * — the block reads `ink-strong` in graphite, not `solid`, because there the accent's 8–12 is not a
   * fill, it *is* the ink. Five identical captions under one shape is the mistake this flag exists to
   * prevent; `unassignedRuns` merges the holes the same way, for the same reason.
   */
  collapsed: boolean;
}

const JOB_OF: Record<string, RampJob> = {
  'color.bg.raised': 'raised',
  'color.bg.surface': 'surface',
  'color.bg.canvas': 'canvas',
  'color.bg.sunken': 'sunken',
  'color.bg.field': 'field',
  'color.bg.hover': 'hover',
  'color.bg.active': 'active',
  'color.border.subtle': 'border-subtle',
  'color.border.default': 'border',
  'tone.{tone}.border': 'border',
  'color.border.strong': 'ink',
  /*
   * A tone's `subtle` and `subtle-hover` are chip *fills*, not ink: they are the tint a status chip sits
   * on. `color.fg.subtle` is the tertiary text at step 9 and is a different job with a different floor,
   * which is exactly why they must not share the name `ink-tertiary` on the strip.
   */
  'tone.{tone}.subtle': 'subtle',
  'tone.{tone}.subtle-hover': 'subtle-hover',
  'color.fg.subtle': 'ink-tertiary',
  'color.fg.muted': 'ink',
  'color.fg.accent': 'ink',
  'color.fg.{tone}': 'ink',
  'color.fg.default': 'ink-strong',
  'tone.{tone}.text': 'ink',
  'color.accent.bg': 'solid',
  'tone.{tone}.solid': 'solid',
  'color.accent.bg-hover': 'solid-hover',
  'tone.{tone}.solid-hover': 'solid-hover',
  'color.accent.fg': 'on-solid',
  'color.fg.on-accent': 'on-solid',
  'tone.{tone}.on-solid': 'on-solid',
  'color.focus.ring': 'focus',
  'color.tooltip.bg': 'tooltip',
  'color.tooltip.fg': 'tooltip',
  'chart.grid': 'chart',
  'chart.axis': 'chart',
  'chart.label': 'chart',
  'chart.sequential-1': 'chart',
  'chart.sequential-2': 'chart',
  'chart.sequential-3': 'chart',
  'chart.sequential-4': 'chart',
  'chart.sequential-5': 'chart',
};

/** The job each token wears on the strip, or `null` for a token that is not painted. */
export function jobOf(token: string): RampJob | null {
  const direct = JOB_OF[token];
  if (direct) return direct;
  for (const key of Object.keys(JOB_OF)) {
    if (key.includes('{tone}') && toneOfTemplate(key, token)) return JOB_OF[key] ?? null;
  }
  return null;
}

/**
 * The band strip's model: 12 chips, in step order, always length 12.
 *
 * Derived, never painted. A static band graphic — the shape Radix uses — assumes every ramp carries the
 * same job at the same step. Ours does not: `neutral-9` is tertiary ink while `accent-9` is the solid
 * button fill, the surface ladder runs the other way in dark, and two ladder roles share a step. So the
 * strip is a projection of `STEP` + `SURFACE_LADDER` for one ramp in one scheme, and a step no token
 * points at renders as `unassigned` — which is a true statement about the contract.
 */
export function bandMap(
  tone: Tone,
  scheme: Scheme,
  family: { accentAlias?: number | undefined } = {},
): BandChip[] {
  const alias = family.accentAlias;

  /*
   * A grayscale family has no second ramp: `aliasAccentRamp` returns `neutral[step]` for 1–7 and
   * `neutral[alias]` for 8–12, so the accent strip is the neutral strip under another name — jobs
   * included. Painting the accent's own sparse roles there would show holes at 1 and 2 where the neutral
   * ramp plainly has `raised` and `surface`, and leave the collapsed 8–12 block with an empty last fifth:
   * a hole inside the block.
   */
  const chips =
    tone === 'accent' && alias !== undefined
      ? paintRamp('neutral', scheme, alias)
      : paintRamp(tone, scheme, alias);

  for (const chip of chips) {
    if (tone === 'accent' && alias !== undefined) chip.collapsed = chip.step >= 8;
    chip.jobs.sort((a, b) => (PRIORITY.get(a) ?? 99) - (PRIORITY.get(b) ?? 99));
    chip.job = chip.jobs[0] ?? 'unassigned';
  }
  return chips;
}

/**
 * Paints one ramp. With an `alias`, the accent ramp is not its own: every token that reads it resolves to
 * a neutral step, so those jobs land on the neutral strip — which is where the focus ring actually is in
 * graphite (`--rdk-focus-ring` is the ink). Skipping that made the strip say a grayscale family has no
 * focus ring at all, when the truth is that the ring moved to the last neutral step.
 */
function paintRamp(tone: Tone, scheme: Scheme, alias?: number): BandChip[] {
  const chips: BandChip[] = Array.from({ length: 12 }, (_, index) => ({
    step: index + 1,
    job: 'unassigned',
    jobs: [],
    collapsed: false,
  }));

  for (const [key, entry] of Object.entries(STEP)) {
    const job = jobOf(key);
    if (!job) continue;

    /*
     * A `{tone}` template is one entry per tone, and the steps coincide for every tone — which is why
     * painting the template key once, as if it belonged to the ramp being painted, stays invisible until
     * an alias sends one tone's roles somewhere else entirely. Expand, then resolve.
     */
    for (const expanded of key.includes('{tone}') ? TONES : [null]) {
      const token = expanded ? key.replace('{tone}', expanded) : key;
      const { tone: entryTone } = stepFor(token);
      const ramp: Tone = entry.ramp === '{tone}' ? (entryTone ?? tone) : entry.ramp;
      const own = resolveStep(entry.step, scheme);

      let step: number;
      if (alias !== undefined && ramp === 'accent') {
        // The alias is what the accent ramp resolves to, so its steps are neutral steps — and only the
        // neutral strip shows them.
        if (tone !== 'neutral') continue;
        step = own <= 7 ? own : alias;
      } else {
        if (ramp !== tone) continue;
        step = own;
      }

      const chip = chips[step - 1];
      if (!chip) continue;
      if (!chip.jobs.includes(job)) chip.jobs.push(job);
    }
  }
  return chips;
}

/** A stretch of consecutive steps no token claims — what a continuous strip draws as one gap. */
export interface StepRun {
  from: number;
  to: number;
}

/**
 * The empty stretches of one ramp, as runs.
 *
 * A continuous strip cannot use a flat list: neutral/light leaves 6 *and* 7 empty, and two adjacent
 * holes are one gap in a colour band, not two. The accent leaves 1–2, 6 and 12 in a chromatic family —
 * three gaps of three different kinds (a leading edge, an interior break, a trailing edge), which is why
 * the run is reported as a span rather than a count.
 *
 * A grayscale family inherits the neutral ramp's runs, because its accent *is* the neutral ramp.
 */
export function unassignedRuns(
  tone: Tone,
  scheme: Scheme,
  family: { accentAlias?: number | undefined } = {},
): StepRun[] {
  const runs: StepRun[] = [];
  for (const chip of bandMap(tone, scheme, family)) {
    if (chip.job !== 'unassigned') continue;
    const last = runs.at(-1);
    if (last && last.to === chip.step - 1) last.to = chip.step;
    else runs.push({ from: chip.step, to: chip.step });
  }
  return runs;
}

/**
 * The steps one ramp leaves empty in a scheme, flattened.
 *
 * It takes a tone because the answer differs per ramp — the accent has four holes to the neutral's two
 * — and because the only consumer is the strip itself, which is never asking about the other ramp. The
 * earlier signature answered "unassigned on both ramps" while its name promised "unassigned", which
 * told anyone reading the accent strip that 1, 2 and 12 were spoken for.
 */
export function unassignedSteps(
  tone: Tone,
  scheme: Scheme,
  family: { accentAlias?: number | undefined } = {},
): number[] {
  return unassignedRuns(tone, scheme, family).flatMap((run) =>
    Array.from({ length: run.to - run.from + 1 }, (_, index) => run.from + index),
  );
}
