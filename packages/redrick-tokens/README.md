# @patricktabar/redrick-tokens

The design tokens: DTCG JSON in, CSS custom properties out. Every visual value in Redrick — colour,
type, space, radius, motion, elevation — is a `--rdk-*` custom property defined here and nowhere else.

```bash
pnpm add @patricktabar/redrick-tokens
```

```ts
import '@patricktabar/redrick-tokens/tokens.css';      // primitives + the default theme on :root
import '@patricktabar/redrick-tokens/density.css';     // data-rdk-density, unlayered on purpose
import '@patricktabar/redrick-tokens/themes/redrick-light.css'; // only when choosing a theme
```

## What is in here

| Entry | What it is |
| --- | --- |
| `./tokens.css` | every token, with `redrick-light` written on `:root` so the stylesheet alone is enough |
| `./density.css` | comfortable and compact spacing, driven by `data-rdk-density` |
| `./themes/*.css` | 26 variants across 13 families, light and dark, applied with `data-rdk-theme` |
| `./themes/index.css` | all of them at once, for a theme switcher |
| `./tokens.json` | the same tokens for tooling: MCP server, Storybook, your build |
| `./presets.json` | the seed colours each theme family was generated from |

Surfaces come in four steps — `raised`, `surface`, `canvas`, `sunken` — plus `field`, which takes the
canvas step because a control is a window to the page. Text and borders stay on the neutral hue while
surfaces lean toward the accent, so a card in this theme is a bed of pale red, not a grey box.

## Pairs with

`@patricktabar/redrick-react` consumes these variables, and `@patricktabar/redrick-fonts` provides the three families the type tokens name.

---

Part of Redrick. MIT.
