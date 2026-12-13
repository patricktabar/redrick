---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': minor
---

`graphite` is a grayscale theme now, not a grey theme with a blue accent.

Its accent is no longer a ramp of its own. A new facet — `accentAlias: 12` — makes the generator read the
accent out of the neutral ramp: `accent.1…7` are the matching neutral steps, `accent.8…12` are all
`neutral.12`. The emitted file carries that as an alias rather than a hex,
`--rdk-color-accent-9: var(--rdk-color-neutral-12)`, so a primary button, a link, a focus ring and a
selected tab are the same ink as the text (`--rdk-color-fg-default`, also `neutral.12`). The chart series,
the sequential ramp and the mesh material follow: eight greys spaced from the ink to the 3:1 floor, a
neutral wash, and status colours as the only hue on the page. AA holds in both schemes — body text
16.42:1 light / 15.64:1 dark, muted 6.38 / 9.88, control border 3.21 / 3.49, focus ring 16.42 / 15.64.

The theme emitter also makes the per-variant files self-contained per scheme, and the claim is now
guarded: a build test walks all 28 `*-light.css` / `*-dark.css` files, requires every role `tokens.css`
declares on `:root` to be declared in the theme's own block, resolves the `var(--rdk-…)` chains inside
that block, and reads `bg-canvas`, `fg-default`, `border-default` and `bg-field` back as hexes — a block
that left a role to `:root` now fails by name instead of rendering light on a dark page. Each file also
declares `color-scheme` (the pair files already did), which is the one part of "dark" a ramp cannot
paint: native controls, scrollbars and `light-dark()` in a 0.6.0 dark theme resolved to `color-scheme:
normal`, i.e. light.

Every other family's emitted colour values are unchanged — regenerating the presets changed only
`graphite/{light,dark}.json`, and the tokens CSS stays within its budget (203.1 kB against 224 kB). All
28 variant files gain the `color-scheme` declaration; nothing else in them changed.
