---
'@patricktabar/redrick-react': patch
---

Label typography is one contract per size role.

Every `__label` rule declaring a `font-size` — 21 across the component sheets, in three roles — now takes its
line-height, letter-spacing and font-weight from one shared class in `styles/base.css` that the part composes:
`.rdk-label--md` for the form label (14 rules), `.rdk-label--sm` for a caption on a mark (6), and
`.rdk-label--lg` for the dropzone label (1). The three properties are declared once per role instead of copied,
so four hardcoded `font-weight: 500`, one hardcoded `600`, two literal letter-spacings and the missing
declarations on five labels are gone; every label gets the role's token line box and weight.

`label-sm` and `label-lg` remain distinct roles, named as exceptions in the test. The test walks the
stylesheets, enumerates the 21 rules and their roles from `font-size`, and fails on a literal weight, a missing
declaration or a copy of the role properties in a component sheet. A mixed row of a TextField label and a
Select label measures both labels at top 16px with the same 15.996px line box, 0.504px tracking and 500 weight.
