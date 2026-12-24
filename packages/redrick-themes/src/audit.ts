import { wcagContrast } from 'culori';

export interface ContrastPair {
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  required: number;
  /**
   * `ratio - required`: how much room the theme has before this pair fails. The audit cannot go red by
   * construction — every ink is nudged until it clears — so the margin is the only thing that varies
   * across shipped families, and the only number that tells you a theme is standing on its floor.
   */
  margin: number;
  pass: boolean;
}

export interface AuditResult {
  ok: boolean;
  pairs: ContrastPair[];
  failures: ContrastPair[];
}

const PAIRS: Array<{ label: string; fg: string; bg: string; required: number }> = [
  { label: 'body text on canvas', fg: 'color.fg.default', bg: 'color.bg.canvas', required: 7 },
  { label: 'body text on surface', fg: 'color.fg.default', bg: 'color.bg.surface', required: 7 },
  { label: 'muted text on canvas', fg: 'color.fg.muted', bg: 'color.bg.canvas', required: 4.5 },
  // The tertiary step is large-text only, so its floor is 3:1 — and the pair exists so the rule is
  // measured instead of documented.
  { label: 'tertiary text on canvas (large)', fg: 'color.fg.subtle', bg: 'color.bg.canvas', required: 3 },
  { label: 'accent solid label', fg: 'color.accent.fg', bg: 'color.accent.bg', required: 4.5 },
  // The label role is text even when it is a label, and it is the one ink a person can pick by hand in the studio — so
  // it is audited like any other, not left to the panel that happens to show a ratio.
  { label: 'label on canvas', fg: 'color.fg.label', bg: 'color.bg.canvas', required: 4.5 },
  { label: 'info solid label', fg: 'tone.info.on-solid', bg: 'tone.info.solid', required: 4.5 },
  { label: 'control border on canvas', fg: 'color.border.default', bg: 'color.bg.canvas', required: 3 },
  { label: 'focus ring on canvas', fg: 'color.focus.ring', bg: 'color.bg.canvas', required: 3 },
];

/** Audits the semantic pairs the system actually ships against WCAG targets. */
export function auditTheme(read: (path: string) => string | undefined): AuditResult {
  const pairs = PAIRS.map(({ label, fg, bg, required }) => {
    const fgValue = read(fg);
    const bgValue = read(bg);
    if (!fgValue) throw new Error(`missing token in theme: ${fg}`);
    if (!bgValue) throw new Error(`missing token in theme: ${bg}`);
    const ratio = wcagContrast(fgValue, bgValue);
    return { label, fg, bg, ratio, required, margin: ratio - required, pass: ratio >= required };
  });
  const failures = pairs.filter((pair) => !pair.pass);
  return { ok: failures.length === 0, pairs, failures };
}
