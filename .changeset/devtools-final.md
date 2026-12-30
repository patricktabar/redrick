---
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-data-table': patch
---

Devtools final layout and overlay scrollbar polish.

Devtools: identity is the `Tile` component with a support-coloured `ELEMENT` eyebrow, status and alignment sentence on one row above the progress bar (`Standard component` in success green when clean), tabs + table in one `Tile` with standard full-width tabs at size md and the table in the panel, tab notes below the tile, last column aligned to its header, overlay bar inset above the rounded corner and shown on hover. `Table`/`DataTable` overlay bars hide until hover (`autoHide='leave'`); the overlay thumb is translucent; enclosed `Tabs` follow the theme control radius.
