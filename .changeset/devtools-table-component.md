---
'@patricktabar/redrick-react': patch
---

The devtools tables are the real `Table` component, and `ScrollArea variant='overlay'` scrolls on both axes.

- The devtools Tokens / States / A11y / Box tables were custom divs without `data-rdk-part`. They now render `Table.Root` with `maxHeight='100%'`, so they are a real `<table role="grid" data-rdk-part="table">` with the sticky header, the overlay scrollbar and the note under the table; the compact typography lives in devtools overrides.
- `ScrollArea` with `orientation='both'` passed `overflow: hidden` on both axes to OverlayScrollbars (`both` matched neither branch), so an overlay area on both axes could not scroll. Fixed. The table's overlay bar now hides until hover (`autoHide='leave'`) and stops 10px above the rounded bottom corner.
