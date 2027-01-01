---
'@patricktabar/redrick-react': minor
---

Adds the `ActionOverlay` family: a wrapper that reveals an action toolbar over media, avatars, tiles, cards and attachments on hover and `:focus-within`, and keeps it visible on coarse pointers. Parts: `Root` and `Actions` (a React Aria `Toolbar`). Shape options are `rounded`, `pill` and `square`, with a `transparent` option that drops the scrim; hidden actions use `visibility: hidden` so they leave the tab order, the wrapper is focusable by default (opt out with `focusable={false}`), and the overlay leaves the child's own link or menu operable underneath as the alternative path.
