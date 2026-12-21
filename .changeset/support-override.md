---
'@patricktabar/redrick-themes': minor
---

A generated theme can choose its label colour: `support` in the facets.

Absent, nothing changes — the theme keeps deriving `color.support.10` from the accent (the hue rotated 40° on the warm side),
which is the rule every preset follows. Present, that hex becomes both `color.support.10` and `color.fg.label`, and it is
audited like every other ink: `label on canvas` is now one of the pairs `generateTheme` reports, at 4.5:1, so a colour
somebody picked by hand cannot ship under an "all pass" header it did not earn.

The Theme Studio takes it where it belongs: a **Support** control under Accent, showing the derived value before anyone
overrides it, cleared along with the alias when a family preset is applied. Its demo page header now carries an eyebrow, so
the label role is visible on the theme you are building rather than only in the contrast panel.
