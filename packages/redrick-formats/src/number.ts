export interface FormatNumberOptions extends Intl.NumberFormatOptions {
  /** A BCP 47 tag. Defaults to the system locale; pass one when the output must be reproducible. */
  locale?: string;
}

const nf = (locale: string | undefined, options: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, options);

/** `1 234,5` in it-IT, `1,234.5` in en-US. Grouping and separators are the locale's business, not ours. */
export function formatNumber(value: number, { locale, ...options }: FormatNumberOptions = {}): string {
  return nf(locale, options).format(value);
}

export interface FormatCurrencyOptions extends Omit<FormatNumberOptions, 'style'> {
  /** ISO 4217. `EUR` by default: the system is European and a wrong default is worse than a required one. */
  currency?: string;
  /** `symbol` (€1.234,50), `code` (EUR 1.234,50) or `name` (1.234,50 euro). */
  display?: 'symbol' | 'code' | 'name';
}

export function formatCurrency(
  value: number,
  { locale, currency = 'EUR', display = 'symbol', ...options }: FormatCurrencyOptions = {},
): string {
  return nf(locale, { style: 'currency', currency, currencyDisplay: display, ...options }).format(value);
}

/** The input is a ratio: `0.42` is 42%. Not a percentage-point multiplier, deliberately. */
export function formatPercent(
  value: number,
  { locale, maximumFractionDigits = 0, ...options }: FormatNumberOptions = {},
): string {
  return nf(locale, { style: 'percent', maximumFractionDigits, ...options }).format(value);
}

/** `1.2K`, `3.4M`. For axes and counters, where the digits are a magnitude, not a value. */
export function formatCompact(
  value: number,
  { locale, maximumFractionDigits = 1, ...options }: FormatNumberOptions = {},
): string {
  return nf(locale, { notation: 'compact', maximumFractionDigits, ...options }).format(value);
}

export interface FormatBytesOptions {
  locale?: string;
  /** 1000 for SI (kB), 1024 for binary (KiB). SI by default: a disk vendor is not lying. */
  base?: 1000 | 1024;
  maximumFractionDigits?: number;
}

const BYTE_UNITS_SI = ['B', 'kB', 'MB', 'GB', 'TB', 'PB'];
const BYTE_UNITS_1024 = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

/** `1.5 MB`, with the unit that makes the number small enough to read. */
export function formatBytes(
  bytes: number,
  { locale, base = 1000, maximumFractionDigits = 1 }: FormatBytesOptions = {},
): string {
  if (!Number.isFinite(bytes)) return '—';
  const units = base === 1024 ? BYTE_UNITS_1024 : BYTE_UNITS_SI;
  let value = Math.abs(bytes);
  let unit = 0;
  while (value >= base && unit < units.length - 1) {
    value /= base;
    unit += 1;
  }
  const formatted = nf(locale, { maximumFractionDigits: unit === 0 ? 0 : maximumFractionDigits }).format(
    value,
  );
  return `${bytes < 0 ? '-' : ''}${formatted} ${units[unit]}`;
}
