---
title: Support
---

# Support

One table, no prose. If a browser is in it, a bug there gets fixed; if it is not, the component degrades
and we say so instead of shipping a polyfill.

## Browsers

| Engine | Floor | Released |
| --- | --- | --- |
| Chrome / Edge | **111** | March 2023 |
| Firefox | **113** | May 2023 |
| Safari (macOS) | **16.4** | March 2023 |
| Safari (iOS) | **16.4** | March 2023 |

Nothing below these works: no IE11, no pre-Chromium Edge, no Opera Mini. That is not a policy of
exclusion, it is what the tokens cost — `oklch()` and `color-mix()` are how twelve-step ramps and
accent-tinted surfaces are computed, and both landed in that window.

The floor is written in the repository's `browserslist`, so Vite, Next, Lightning CSS and ESLint
all inherit it, and `packages/redrick-react/test/support-floor.test.ts` fails the build if component
CSS reaches for something newer.

## What fails soft

These are prettier where supported and invisible where not — no guard, no fallback:

| Feature | Works from | Without it |
| --- | --- | --- |
| `text-wrap: balance` | Chrome 114, Safari 17.5, Firefox 121 | headings wrap at the line length, not balanced |
| `text-wrap: pretty` | Chrome 117, Safari 17.5 — **never in Firefox** | widows; same text, less tidy |
| `font-variant-numeric` | everywhere in the floor | figures stop being tabular |

## What fails hard

Selectors and values do not degrade — they drop. `:has()` in a browser without it matches nothing and
the rule vanishes, which is exactly how selection stayed invisible in both calendars for a year. So
the guard rejects these outside `@supports`: `:has()`, container queries, `light-dark()`, CSS anchor
positioning, and `if()` in a value.

## What is ignored

Unknown *properties* are simply dropped by the engine, and we use that on purpose:
`scrollbar-gutter: stable` in the message scroller and the data table (Safari 18.2), `field-sizing`,
`interpolate-size`, `@starting-style` and view transitions. Below the floor the layout is a few pixels
less stable, nothing else.

## Runtime

| | Floor | Note |
| --- | --- | --- |
| React | **19** | peer dependency; React 18 is not tested and not claimed |
| Node | **20.19** | SSR and tooling; `require(esm)` landed in this line |
| Bundlers | Vite 5+, Next 15, Rspack, Parcel 2 | anything that resolves ESM exports and CSS imports |

## Testing

Chromium, WebKit and Firefox through Playwright, on the four e2e specs plus Storybook. WebKit on Linux
is not Safari, so Safari-specific bugs are found by report, not by CI — that is the honest state of it
until visual regression runs on a real Safari.
