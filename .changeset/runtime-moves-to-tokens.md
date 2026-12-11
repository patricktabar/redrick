---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': minor
'@patricktabar/redrick-react': minor
---

The theme runtime moved to where the dependency graph wants it: **`@patricktabar/redrick-tokens/runtime`**
(`applyTheme`, `applyThemeScript`, `resolveScheme`, `storedScheme`, `setScheme`). It had landed in
`redrick-themes`, but `useTheme` has to live in `redrick-react`, and making the component library depend on the
generator would pull `culori` and `zod` into every consumer of a button. `redrick-tokens` is already a
dependency of both. **`@patricktabar/redrick-themes/runtime` is removed** (pre-1.0, no external consumer).

New: **`@patricktabar/redrick-react/theme`** — `useTheme({ storageKey, attribute? })`, hydration-safe: it starts
on `system` and applies the stored choice in an effect, so the server and the first client render agree.
