---
'@patricktabar/redrick-themes': minor
---

`@patricktabar/redrick-themes/runtime`: the half a generator cannot own. `applyTheme(choice, { storageKey })`
paints `data-rdk-scheme` and `color-scheme` on the root, keeps a live listener while the choice is `system`,
and returns a teardown; `applyThemeScript(...)` is the same rule as a string for a pre-paint inline `<script>`,
so the first paint is already the right scheme. `storageKey` is required — a multi-tenant consumer namespaces
it, and a library that picks a global key collides with the next one. No React and no DOM at import time.
