---
'@patricktabar/redrick-react': minor
---

`<RedrickDevTools/>` — the development window: launcher, glass floating panel, segmented tabs, overlay scroll.

- Mount once at the app root: renders its children untouched and adds a glass launcher disc (octopus head mark) in the corner that opens a `FloatingPanel` on glass (`surface='glass'`). The panel body is a `ScrollArea variant='overlay'`, so the bar sits above the content instead of moving the layout.
- Structure: identity tile (octopus detail behind the text), opaque segmented tabs (`Tokens | States | Box | A11y`) and the active pane — panes are empty states until the inspector lands.
- Gate: in a production build the component returns its children only; `force` renders it anyway (staging, QA, docs). Props: `defaultOpen`, `shortcut` (`Ctrl+Shift+D`, parsed by `parseShortcut`), `tokenPrefix` (`--rdk-`), `themes`, `force`, `hideBanner`, `className`.
- `console.info` on mount: one line saying the tool is mounted and the chord that toggles it.
- `data-rdk-devtools-root` marks the tool's own subtree; `highlightParts` and `outlineCustom` skip it (`data-rdk-devtools` stays the overlay's attribute).
- `FloatingPanel` gains `label`: the dialog's accessible name when `title` is not a plain string (the devtools title carries the version chip).
- `build.mjs` copies png/svg assets from `src` next to the stylesheets, so the devtools octopus crops ship in `dist/devtools`.
