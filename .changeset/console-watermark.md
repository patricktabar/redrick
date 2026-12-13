---
'@patricktabar/redrick-react': minor
---

A console watermark you opt into: `<RedrickProvider banner />` from `@patricktabar/redrick-react/devtools`.

It prints the REDRICK wordmark, the version of the package that is actually running, and the repository — once,
on mount, and only when `banner` is set. Importing the subpath or rendering the provider without the prop writes
nothing; the entry is not in the barrel, so an app that never asks does not download it.

The block is built to survive the place it lands in:

- **The art carries no colour.** It inherits the devtools foreground, which is the only ink that is readable on
  both a white and a near-black console. The accent goes on the version and the link: `#b3232d` on light,
  `#ff7b7b` on dark, chosen with `matchMedia` and re-printed when the scheme changes.
- **The octopus is conditional.** Console text has no GitHub mark, so 🐙 is the nearest thing — but it is a
  system font, and a machine without one draws a tofu box that reads as a bug. Each emoji family is checked
  individually (the obvious comma-list `document.fonts.check()` asks for all three at once and reports "no
  emoji" on two of the three platforms) and confirmed with a canvas width comparison; without a real glyph the
  line prints without it.
- **The version is stamped at build time.** `build.mjs` writes the manifest's version into
  `dist/devtools/version.js`; nothing is typed by hand, so a release cannot ship a banner that names the
  previous one.

`printBanner()` remains available for an app that wants the block on demand, and returns the unsubscribe for
the scheme listener.
