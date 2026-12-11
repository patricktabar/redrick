# @patricktabar/redrick-fonts

The three families Redrick ships, as variable `woff2` with the `@font-face` rules already written:
**Inter** for body and controls (100–900), **Source Serif 4** for display and headlines (100–900),
**JetBrains Mono** for code, identifiers and figures (100–800). Latin subset, served from the package,
self-hosted — nothing is fetched from a third party at runtime.

```bash
pnpm add @patricktabar/redrick-fonts
```

```ts
import '@patricktabar/redrick-fonts/inter.css';  // 'Inter'
import '@patricktabar/redrick-fonts/serif.css';  // 'Source Serif 4'
import '@patricktabar/redrick-fonts/mono.css';   // 'JetBrains Mono'
```

Import them **before** `@patricktabar/redrick-tokens/tokens.css`: the token sheet names these families
in `--rdk-font-family-*`, and a missing `@font-face` falls back to the browser default silently, so the
sheet and the fonts have to agree.

| File | Family | Weights |
| --- | --- | --- |
| `inter.css` + `inter-latin-wght.woff2`, `inter-latin-wght-italic.woff2` | Inter | 100–900, roman **and italic** |
| `serif.css` + `source-serif-4-latin-wght.woff2` | Source Serif 4 | 100–900 |
| `mono.css` + `jetbrains-mono-latin-wght.woff2` | JetBrains Mono | 100–800 |
| `geist.css` + `geist-latin-wght.woff2`, `geist-latin-wght-italic.woff2` | Geist | 100–900, roman **and italic** |
| `spectral.css` + `spectral-latin-{400,500,600}.woff2`, `spectral-latin-italic-{400,500,600}.woff2` | Spectral | 400 / 500 / 600, each with its italic |

Spectral has no variable version upstream (Google ships static instances only), so the family is complete
as statics — every weight and both styles exist, and nothing renders a synthetic oblique.

The typefaces are **not** MIT: they ship under the SIL Open Font License, and `OFL.txt`,
`OFL-jetbrains-mono.txt` and `OFL-source-serif-4.txt` travel with them. The MIT `LICENSE` in this
package covers the packaging.

## Pairs with

`@patricktabar/redrick-tokens` — the type roles (`display`, `title`, `body`, `code`) name these three
families, so the tokens are what choose between them.

---

Part of Redrick. MIT.
