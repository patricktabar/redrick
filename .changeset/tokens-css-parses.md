---
'@patricktabar/redrick-tokens': patch
---

`dist/tokens.css` parses again. The default-theme block was copied from the variant by slicing to the last
`}` in `redrick-light.css` — which is the `@layer rdk.theme.variant` block's — so the emitted file carried
one `}` too many. Browsers recover from it; a real parser does not: Tailwind v4 stopped on
`tokens.css:824:1: Missing opening {`, and the consumer lost the type scale from that line on
(`headline-lg` at 16px instead of 32px).

The slice now matches braces instead of guessing, and `build.mjs` refuses to write a dist whose CSS does not
parse: brace depth must be 0 at EOF and `postcss.parse` must accept every emitted file. The tests assert the
same over `dist/`, so the guard cannot be bypassed by skipping the build step.
