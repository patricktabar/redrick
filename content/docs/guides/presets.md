---
title: Presets
---

# Presets

A preset is a theme plus the decisions around it: it is the thing a product picks once, not a per-screen choice. Redrick ships **28 audited variants**: 14 families, each in light and dark.

| Family      | Neutral seed | Accent seed | Character                          |
| ----------- | ------------ | ----------- | ---------------------------------- |
| `redrick`   | `#71717a`    | `#4f46e5`   | neutral grey, indigo — the default |
| `kanagawa`  | `#54546d`    | `#7e9cd8`   | ink-wash blue, cool and muted      |
| `rose-pine` | `#575279`    | `#eb6f92`   | plum neutral, rose accent          |
| `forest`    | `#5b6660`    | `#2f9e44`   | green, calm and organic            |
| `ember`     | `#6b625c`    | `#e8590c`   | warm brown, burnt orange           |
| `ocean`     | `#5c6770`    | `#0c8599`   | teal, clean and technical          |
| `plum`      | `#6b6470`    | `#9c36b5`   | purple, editorial                  |
| `slate`     | `#64748b`    | `#3b5bdb`   | blue-grey, product neutral         |
| `sand`      | `#78716c`    | `#b8860b`   | desert neutrals, gold              |
| `crimson`   | `#6d646c`    | `#c2255c`   | magenta-red, confident             |
| `jade`      | `#3f4a48`    | `#0ca678`   | dark-neutral, jade green           |
| `violet`    | `#71717a`    | `#7048e8`   | zinc, strong violet                |
| `graphite`  | `#737373`    | `#111111`   | true grey; the accent *is* `neutral.12` |

Every variant is generated from its two seeds by the OKLCH engine — except `graphite`, whose accent is not a seed at all: it is a pointer into the neutral ramp at step 12, so `--rdk-color-accent-9` **is** `--rdk-color-neutral-12` and a primary button, a link, a focus ring and a selected tab are the same ink as the text. Then each variant is audited: text on canvas, text on solid, control boundaries at 3:1, focus ring. A variant that fails the audit never reaches the manifest.

## Using them

```tsx

```

```html
<html data-rdk-theme="kanagawa-dark"></html>
```

`@patricktabar/redrick-tokens/presets.json` lists every variant with its family and scheme, so a switcher can be built from the published package instead of a copied array — `apps/example` does exactly that.

## What a preset may change

- palette ramps (neutral, accent, danger, success, warning) and the contrast-corrected semantic leaves derived from them.

## What a preset must not change

- token names, component variable names, the part structure of any component, z-index roles, spacing or type roles. Those are profile decisions, not presets.

That boundary is what lets a consumer drop a preset in without reading our source, and what keeps a component's documentation true across presets.

## Adding a preset

1. Add the family and its two seeds to `tools/presets.ts`.
2. Run `node tools/presets.ts` — it regenerates the preset JSON and the manifest, and fails on an audit error.
3. Rebuild tokens (`pnpm --filter @patricktabar/redrick-tokens build`); `themes/index.css` and `presets.json` update themselves.
4. Add a row to the table above.
