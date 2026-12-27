---
'@patricktabar/redrick-react': patch
---

Sheet: the overlay uses the same pale scrim as Dialog.

`.rdk-sheet__overlay` painted `var(--rdk-color-overlay)` — a dark scrim (`color-mix(in oklab, #121010 40%,
transparent)`) — under a `blur(8px)`, so a sheet greyed the page out to charcoal while a dialog over the same
page used the pale relative-colour tint. It now declares the same scrim as Dialog:
`hsl(from var(--rdk-color-fg-default) h 30% 95% / 0.62)`, with `--rdk-color-overlay` kept as the fallback for
engines without relative colour. Both overlays compute to `color(srgb 0.965 0.935 0.935 / 0.62)` with the same
blur; `css-contract.test.ts` asserts the two sheets carry the same scrim.
