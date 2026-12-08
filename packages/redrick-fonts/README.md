# @patricktabar/redrick-fonts

The three families Redrick ships, as variable `woff2` with the `@font-face` rules already written:
**Figtree** for body and controls, **Crimson Pro** for display and headlines, **Geist Mono** for code,
identifiers and figures.

```bash
pnpm add @patricktabar/redrick-fonts
```

```ts
import '@patricktabar/redrick-fonts/inter.css';  // the sans: Figtree, weights 300–900
import '@patricktabar/redrick-fonts/serif.css';  // Crimson Pro, italic included
import '@patricktabar/redrick-fonts/mono.css';   // Geist Mono
```

Import them before `@patricktabar/redrick-tokens/tokens.css`: the token sheet names these families, and
a missing `@font-face` silently falls back to the browser's default. Files are subset to Latin and
served from the package, so nothing is fetched from a third party at runtime.
