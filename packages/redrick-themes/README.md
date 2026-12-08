# @patricktabar/redrick-themes

Theme generation for Redrick: two seed colours in, twelve-step OKLCH ramps, a contrast audit and a CSS
block out. This is what the theme studio runs in the browser, and what `redrick-tokens` was built with.

```bash
pnpm add @patricktabar/redrick-themes
```

```ts
import { generateTheme } from '@patricktabar/redrick-themes';

const theme = generateTheme({
  name: 'my-product',
  scheme: 'light',
  palette: { neutral: '#6e6a70', accent: '#cc2936' },
});

theme.audit.ok;   // false if any pair misses its WCAG target
theme.css;        // a scoped block: [data-rdk-theme="my-product"] { --rdk-color-…: … }
```

## API

| Export | Answers |
| --- | --- |
| `generateTheme(facets)` | ramps, tokens, audit and CSS for one theme |
| `validateTheme(facets)` | the same input through the schema, without generating |
| `auditTheme(read)` | seven contrast pairs against WCAG targets |
| `synthesizeScale(seed, scheme)` | one colour to a twelve-step ramp |
| `ensureContrast(fg, bg, ratio)` | nudges a foreground until it meets a ratio |

Semantic tones — `danger`, `success`, `warning`, `info` — keep their own hue by default: a warm blue
stops reading as "notice". The one thing a family always controls is the neutral ramp, which is where
the accent tint on surfaces comes from.

## Pairs with

`@patricktabar/redrick-tokens` — `generateTheme` writes the same token names the stylesheet defines, so a generated theme and a shipped one are interchangeable.

---

Part of Redrick. MIT.
