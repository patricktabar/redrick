export type DateInput = Date | number | string;

const toDate = (value: DateInput): Date => (value instanceof Date ? value : new Date(value));

export interface FormatDateOptions {
  locale?: string;
  dateStyle?: 'full' | 'long' | 'medium' | 'short';
  timeStyle?: 'full' | 'long' | 'medium' | 'short';
  timeZone?: string;
}

/** A date the reader can act on. `medium` by default: 2 Dec 2026, not 12/02/2026. */
export function formatDate(
  value: DateInput,
  { locale, dateStyle = 'medium', timeStyle, timeZone }: FormatDateOptions = {},
): string {
  return new Intl.DateTimeFormat(locale, { dateStyle, timeStyle, timeZone }).format(toDate(value));
}

export interface FormatRelativeTimeOptions {
  locale?: string;
  /** Force a unit; otherwise the largest one that fits. */
  unit?: Intl.RelativeTimeFormatUnit;
  numeric?: 'always' | 'auto';
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000_000],
  ['month', 2_592_000_000],
  ['week', 604_800_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1_000],
];

/**
 * `3 hours ago`, `in 2 days`. Measured against `now`, which you can pass: a relative time that reads the
 * clock inside a render is a component that changes when React re-renders it.
 */
export function formatRelativeTime(
  value: DateInput,
  { locale, unit, numeric = 'always' }: FormatRelativeTimeOptions = {},
  now: DateInput = Date.now(),
): string {
  const target = toDate(value).getTime();
  const delta = target - toDate(now).getTime();
  const chosen =
    unit ??
    RELATIVE_UNITS.find(([, ms]) => Math.abs(delta) >= ms)?.[0] ??
    ('second' as const);
  const divisor = RELATIVE_UNITS.find(([name]) => name === chosen)?.[1] ?? 1_000;
  return new Intl.RelativeTimeFormat(locale, { numeric }).format(Math.round(delta / divisor), chosen);
}

export interface FormatDurationOptions {
  /** `clock` = 1:04:09, `long` = 1h 4m 9s. */
  style?: 'clock' | 'long';
  /** Seconds under an hour, `clock` only: 04:09 instead of 0:04:09. */
  compactHours?: boolean;
}

/** A duration is not a date: it has no timezone and no month. */
export function formatDuration(
  milliseconds: number,
  { style = 'clock', compactHours = true }: FormatDurationOptions = {},
): string {
  const total = Math.max(0, Math.round(milliseconds / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (style === 'long') {
    const parts = [hours ? `${hours}h` : '', minutes ? `${minutes}m` : '', `${seconds}s`].filter(Boolean);
    return parts.join(' ');
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return compactHours ? `${pad(minutes)}:${pad(seconds)}` : `0:${pad(minutes)}:${pad(seconds)}`;
}

export interface FormatListOptions {
  locale?: string;
  type?: 'conjunction' | 'disjunction' | 'unit';
}

/** `a, b and c` — the serial comma is the locale's decision. */
export function formatList(items: string[], { locale, type = 'conjunction' }: FormatListOptions = {}): string {
  return new Intl.ListFormat(locale, { type, style: 'long' }).format(items);
}

export interface FormatPluralOptions {
  locale?: string;
  one: string;
  other: string;
  /** Zero often gets its own word: `no items`, not `0 items`. */
  zero?: string;
}

/** Picks the form the locale actually uses, and reports the number it agreed with. */
export function formatPlural(
  count: number,
  { locale, one, other, zero }: FormatPluralOptions,
): string {
  const category = new Intl.PluralRules(locale).select(count);
  if (count === 0 && zero) return zero;
  return category === 'one' ? one : other;
}
