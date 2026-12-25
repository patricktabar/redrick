import { parse, wcagContrast } from 'culori';
import { describe, expect, it } from 'vitest';
import { auditTheme } from '../src/audit.ts';

const theme = (overrides: Record<string, string> = {}) => {
  const base: Record<string, string> = {
    'color.fg.default': '#111111',
    'color.fg.muted': '#555555',
    // The tertiary step is large-text only, so the fixture gives it a 3:1 value, not a 4.5 one.
    'color.fg.subtle': '#949494',
    'color.bg.canvas': '#ffffff',
    'color.bg.surface': '#ffffff',
    'color.accent.bg': '#4f46e5',
    'color.accent.fg': '#ffffff',
    // The label role is text at 4.5:1, the same floor as muted: a fixture without it would throw.
    'color.fg.label': '#7f6433',
    'color.border.default': '#858589',
    'color.focus.ring': '#5a5ce4',
    'tone.info.solid': '#2674c0',
    'tone.info.on-solid': '#ffffff',
  };
  return (path: string) => ({ ...base, ...overrides })[path];
};

describe('auditTheme', () => {
  it('passes a compliant theme and reports every pair', () => {
    const result = auditTheme(theme());
    expect(result.failures).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.pairs.length).toBeGreaterThanOrEqual(6);
  });

  it('rejects a border below the 3:1 non-text requirement', () => {
    // The pre-2026 border step (neutral-6) measured 1.79:1 and was accepted; it must not be again.
    const result = auditTheme(theme({ 'color.border.default': '#c1c1c4' }));
    expect(result.ok).toBe(false);
    expect(result.failures.map((f) => f.label)).toContain('control border on canvas');
  });

  it('rejects a tertiary step below the 3:1 large-text floor', () => {
    const result = auditTheme(theme({ 'color.fg.subtle': '#cfcfcf' }));
    expect(result.ok).toBe(false);
    expect(result.failures.map((f) => f.label)).toContain('tertiary text on canvas (large)');
  });

  it('names the failing pair', () => {
    const result = auditTheme(theme({ 'color.fg.muted': '#f7f7f7' }));
    expect(result.ok).toBe(false);
    expect(result.failures.map((f) => f.label)).toContain('muted text on canvas');
  });

  it('throws on a missing token', () => {
    expect(() => auditTheme((path) => (path === 'color.bg.canvas' ? undefined : '#000'))).toThrow(/missing token/);
  });

  it('carries the resolved colours, not only the paths', () => {
    // A pair whose consumer paints `pair.bg` gets a transparent swatch and no error: `color.bg.canvas`
    // is a valid custom-property path and an invalid colour. The swatch that never painted for four
    // renders was this, read as "pale".
    const result = auditTheme(theme());
    for (const pair of result.pairs) {
      expect(parse(pair.fgValue)).not.toBeUndefined();
      expect(parse(pair.bgValue)).not.toBeUndefined();
      expect(pair.fgValue).not.toBe(pair.fg);
      expect(pair.bgValue).not.toBe(pair.bg);
      expect(wcagContrast(pair.fgValue, pair.bgValue)).toBeCloseTo(pair.ratio, 10);
    }
  });
});
