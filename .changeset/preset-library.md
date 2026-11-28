---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': patch
---

The preset library is real: **24 audited variants** across 12 families (redrick, kanagawa, rose-pine,
forest, ember, ocean, plum, slate, sand, crimson, carbon, violet), each in light and dark.

- `tools/presets.ts` generates every variant from two seeds, writes the DTCG override files and the
  manifest, and exits non-zero if any variant fails the contrast audit.
- `@patricktabar/redrick-tokens/themes/index.css` imports all variants in one line, and
  `presets.json` ships the manifest so a theme switcher reads ids and schemes from the package.
- The engine now falls back to pure black or white when a hue-preserving contrast nudge stalls; two
  accent-on-solid pairs (forest, carbon) were stuck at 4.06:1 against a 4.5 requirement.
- `apps/example` switches themes from the rail using that manifest, so a preset change is visible
  across every page instead of in swatches.
