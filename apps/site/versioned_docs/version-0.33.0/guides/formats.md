---
title: Formatting
---

# Formatting

`@patricktabar/redrick-formats` is `Intl`, wrapped: the same functions in every app, with the defaults we
argued for once instead of the ones each screen invented.

```ts

```

No dependency, no React, no CSS. It runs in a table cell, a chart axis, an email template and a test.

## The functions

| Function | Default | What it refuses to do |
| --- | --- | --- |
| `formatNumber(value)` | locale grouping | assume a separator |
| `formatCurrency(value, { currency })` | `EUR`, symbol | guess a currency from a locale |
| `formatPercent(ratio)` | 0 decimals | take `42` and mean 42% (it wants `0.42`) |
| `formatCompact(value)` | `1.2K` | replace the real number in a table |
| `formatBytes(bytes)` | SI, `1.5 MB` | claim KiB when it means kB (`base: 1024`) |
| `formatDate(value)` | `2 Dec 2026` | read the clock |
| `formatRelativeTime(value, options, now)` | `3 hours ago` | read the clock by itself |
| `formatDuration(ms)` | `1:04:09` | treat a duration as a date |
| `formatList(items)` | `a, b, and c` | impose the serial comma on Italian |
| `formatPlural(count, { one, other, zero })` | category-aware | concatenate `count + " files"` |

## Three rules

**Pass the locale when the output is asserted.** The default is the system locale, which is right on screen
and wrong in a test. `formatNumber(1234.5, { locale: 'it-IT' })` is `1234,5` — Italian only starts grouping
at five digits, and that is a CLDR decision, not a bug.

**A percent is a ratio.** `formatPercent(0.42)` is `42%`. The alternative — accepting `42` and dividing —
turns a wrong value into a plausible one.

**A relative time needs a `now`.** `formatRelativeTime(date, options, now)` takes it as the third argument.
A component that reads `Date.now()` inside render is a component that changes when React re-renders it.

## Where it does not belong

- **Inside a virtualized cell on every frame.** Format once per data change, memoize the string.
- **As a replacement for a real locale.** If the app has an `I18nProvider`, pass its locale down; two
  sources of truth for the same tag will disagree at 23:59 on a timezone boundary.
- **For prose.** "in 2 days" is a label; a sentence that needs plural agreement needs `formatPlural` inside
  the sentence, not around it.
