# @patricktabar/redrick-fonts

## 0.37.0

No changes in this release.

## 0.36.0

No changes in this release.

## 0.35.0

No changes in this release.

## 0.34.0

No changes in this release.

## 0.33.2

No changes in this release.

## 0.33.1

No changes in this release.

## 0.33.0

No changes in this release.

## 0.32.1

No changes in this release.

## 0.32.0

No changes in this release.

## 0.31.0

No changes in this release.

## 0.30.0

No changes in this release.

## 0.29.0

No changes in this release.

## 0.28.0

No changes in this release.

## 0.27.1

No changes in this release.

## 0.27.0

No changes in this release.

## 0.26.0

No changes in this release.

## 0.25.1

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

No changes in this release.

## 0.23.0

No changes in this release.

## 0.22.0

No changes in this release.

## 0.21.0

No changes in this release.

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.

## 0.20.0

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.1

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.0

No changes in this release.

## 0.11.0

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.0

No changes in this release.

## 0.8.0

No changes in this release.

## 0.7.1

No changes in this release.

## 0.7.0

No changes in this release.

## 0.6.0

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- 418c5f9: Italic completeness. **Inter** and **Geist** ship their variable italics (latin subset, 50 kB and 30 kB), so
  `<em>` in a body sans is a real italic instead of a synthetic oblique. **Spectral** is complete as a static
  family — 400 / 500 / 600 each with its italic — because no variable Spectral exists upstream; the previous
  shipment had 400, 600 and a single italic.

## 0.2.0

### Minor Changes

- 9617a10: The picker and the package now agree: Geist, Instrument Sans, Figtree, Geist Mono and IBM Plex Mono
  ship as stylesheets with their OFL licences, so selecting one in the studio renders that face instead
  of falling back to the system stack.
- a1c3a37: Five serif families instead of one: `serif.css` (Source Serif 4, the default), `newsreader.css`,
  `spectral.css`, `literata.css` and `crimson-pro.css`, each with its OFL licence. Newsreader was
  listed in the studio but never loaded, so picking it silently fell back to Georgia; it ships now.
- ca802e8: Typography: three orchestrated families and a real text-colour scale.
  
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
