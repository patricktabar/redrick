---
'@patricktabar/redrick-react': patch
---

`Page.Header` stacks its actions under the title below 34rem.

At 390px the row kept the buttons beside the title, and a three-line title with two buttons beside it means the buttons take
the title's line and the title runs underneath them. The page is now the container the header measures itself against
(`container-type: inline-size` on `Page`), so a shell that narrows the content narrows the header with it — the viewport was
never the right proxy. Under 34rem the title row becomes a column and the actions wrap under the title; above it nothing
changed.

Guarded by `e2e/page-header-narrow.spec.ts`: 390px stacks (actions' top at or below the title's bottom) and 900px keeps them
side by side, measured geometrically rather than by reading the stylesheet.
