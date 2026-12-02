import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  formatCompact,
  formatCurrency,
  formatDate,
  formatDuration,
  formatList,
  formatNumber,
  formatPercent,
  formatPlural,
  formatRelativeTime,
} from '../src/index.ts';

const at = (iso: string) => new Date(iso);

describe('numbers', () => {
  it('leaves grouping to the locale', () => {
    expect(formatNumber(1234.5, { locale: 'en-US' })).toBe('1,234.5');
    // Italian starts grouping at five digits (minGroupingDigits: 2), so 1234 stays whole.
    expect(formatNumber(1234.5, { locale: 'it-IT' })).toBe('1234,5');
    expect(formatNumber(12345.5, { locale: 'it-IT' })).toBe('12.345,5');
  });

  it('formats currency with a symbol, a code, or a name', () => {
    expect(formatCurrency(12345.5, { locale: 'it-IT' })).toBe('12.345,50\u00a0€');
    expect(formatCurrency(1234.5, { locale: 'en-US', currency: 'USD' })).toBe('$1,234.50');
    expect(formatCurrency(1234.5, { locale: 'de-DE', display: 'code' })).toBe('1.234,50 EUR');
  });

  it('takes a ratio for a percent', () => {
    expect(formatPercent(0.42, { locale: 'en-US' })).toBe('42%');
    expect(formatPercent(0.428, { locale: 'en-US', maximumFractionDigits: 1 })).toBe('42.8%');
  });

  it('compacts for axes and counters', () => {
    expect(formatCompact(1200, { locale: 'en-US' })).toBe('1.2K');
    expect(formatCompact(3_400_000, { locale: 'en-US' })).toBe('3.4M');
  });
});

describe('bytes', () => {
  it('uses SI by default and binary on request', () => {
    expect(formatBytes(1_500_000, { locale: 'en-US' })).toBe('1.5 MB');
    expect(formatBytes(1_536, { locale: 'en-US', base: 1024 })).toBe('1.5 KiB');
    expect(formatBytes(512, { locale: 'en-US' })).toBe('512 B');
  });

  it('says nothing rather than NaN', () => {
    expect(formatBytes(Number.NaN)).toBe('—');
  });
});

describe('dates', () => {
  it('defaults to a medium date', () => {
    expect(formatDate(at('2026-12-02T10:00:00Z'), { locale: 'en-GB', timeZone: 'UTC' })).toBe('2 Dec 2026');
  });

  it('measures relative time against a given now', () => {
    const now = at('2026-12-02T12:00:00Z');
    expect(formatRelativeTime(at('2026-12-02T09:00:00Z'), { locale: 'en-US' }, now)).toBe('3 hours ago');
    expect(formatRelativeTime(at('2026-12-04T12:00:00Z'), { locale: 'en-US' }, now)).toBe('in 2 days');
  });

  it('formats durations without pretending they are dates', () => {
    expect(formatDuration(3_849_000)).toBe('1:04:09');
    expect(formatDuration(249_000)).toBe('04:09');
    expect(formatDuration(249_000, { compactHours: false })).toBe('0:04:09');
    expect(formatDuration(3_849_000, { style: 'long' })).toBe('1h 4m 9s');
  });
});

describe('text', () => {
  it('joins lists the locale way', () => {
    expect(formatList(['ada', 'grace', 'alan'], { locale: 'en-US' })).toBe('ada, grace, and alan');
    expect(formatList(['ada', 'grace'], { locale: 'it-IT' })).toBe('ada e grace');
  });

  it('picks the plural category the locale uses', () => {
    expect(formatPlural(1, { locale: 'en-US', one: 'file', other: 'files' })).toBe('file');
    expect(formatPlural(0, { locale: 'en-US', one: 'file', other: 'files', zero: 'no files' })).toBe('no files');
    expect(formatPlural(0, { locale: 'en-US', one: 'file', other: 'files' })).toBe('files');
  });
});
