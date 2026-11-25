import { describe, expect, it } from 'vitest';
import { auditTheme } from '../src/audit.ts';

const theme = (overrides: Record<string, string> = {}) => {
  const base: Record<string, string> = {
    'color.fg.default': '#111111',
    'color.fg.muted': '#555555',
    'color.bg.canvas': '#ffffff',
    'color.bg.surface': '#ffffff',
    'color.accent.bg': '#4f46e5',
    'color.accent.fg': '#ffffff',
    'color.border.default': '#c1c1c4',
    'color.focus.ring': '#5a5ce4',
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

  it('names the failing pair', () => {
    const result = auditTheme(theme({ 'color.fg.muted': '#f7f7f7' }));
    expect(result.ok).toBe(false);
    expect(result.failures.map((f) => f.label)).toContain('muted text on canvas');
  });

  it('throws on a missing token', () => {
    expect(() => auditTheme((path) => (path === 'color.bg.canvas' ? undefined : '#000'))).toThrow(
      /missing token/,
    );
  });
});
