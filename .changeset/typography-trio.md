---
'@patricktabar/redrick-fonts': minor
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

Typography: three orchestrated families and a real text-colour scale.

- **`@patricktabar/redrick-fonts` (new).** Self-hosted variable fonts with their OFL licences: Inter for
  UI, Source Serif 4 for prose, JetBrains Mono for identifiers. Import `inter.css`, `serif.css`,
  `mono.css`; the token stack falls back to system fonts when they are absent.
- **Headings and display roles are now 600** (`ui` profile), so a page title anchors the hierarchy
  instead of just being large.
- **Text colour has importance levels and tone accents.** `fg-default` / `fg-muted` / `fg-subtle` cover
  primary, secondary and tertiary text, and `fg-accent`, `fg-success`, `fg-warning`, `fg-danger` carry
  meaning. `TextTone` gains `success` and `warning`.
- **`Text` accepts `family='sans' | 'serif' | 'mono'`**, so prose, UI copy and identifiers share one
  component. `strong` inside text is 600 rather than 700, and body roles use `text-wrap: pretty` to
  avoid widows.
