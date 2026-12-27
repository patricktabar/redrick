---
'@patricktabar/redrick-react': patch
---

Dialog: the corner close button sits at the top beside the title on a `dividers` panel.

`.rdk-dialog__panel[data-dividers='true'] > :not(.rdk-dialog__header, .rdk-dialog__footer)` gave every
other child `margin-block: var(--rdk-space-300)` — including the absolutely positioned corner X, which
then landed 12px below the title it sits beside (29px from the panel's top instead of 17px). The close
button is excluded from the dividers' rhythm; measured on the rendered panel: title box top 17px, close
button top 17px.
