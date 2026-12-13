---
'@patricktabar/redrick-tokens': minor
---

The four materials are tokens now, not recipes a consumer re-invents: `--rdk-material-gradient-linear`,
`--rdk-material-gradient-mesh`, `--rdk-material-pattern-grid` (with `-grid-size`),
`--rdk-material-pattern-hatch`, and the glass pair `--rdk-material-glass-blur` / `-surface` / `-opacity`.

`--rdk-font-weight-display` (350) joins the weight scale for display type, one step below regular.

A material is a composite value, so a broken reference would survive the build as a literal `{color.x}`
and reach a browser as an invalid gradient; the build test now asserts no material ships one.
