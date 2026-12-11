---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-react': patch
---

The default theme on `:root` moves into `@layer rdk.theme.default`. It was written unlayered, and
unlayered styles win over every layered one, so the `[data-rdk-theme]` variants could never override it:
a consumer importing `redrick-react/styles.css` (which imports `tokens.css`) got redrick-light and no
scheme switch, whatever the attribute said. Measured in the docs Storybook: with
`data-rdk-theme="redrick-dark"` on `<html>`, `--rdk-color-neutral-2` still resolved to `#fff4f1`.

`layers.css` now declares `rdk.theme.default` between `rdk.tokens` and `rdk.theme.family`, so importing
tokens.css alone still gives redrick-light and a variant still wins over it. A test in the tokens package
asserts the block is layered, and the css contract asserts the order.
