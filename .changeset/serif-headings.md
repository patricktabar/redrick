---
'@patricktabar/redrick-tokens': patch
---

Serif belongs to headings, not body copy. `display-*` and `headline-*` roles now resolve to Source
Serif 4 while `title-*`, `body-*` and `label-*` stay on Inter and `code` stays on JetBrains Mono, so a
page title reads as editorial without turning paragraphs into book text. Metrics stay sans: pass
`family='sans'` with `numeric` on the `Text` component for large tabular values.
