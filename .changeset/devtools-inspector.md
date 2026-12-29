---
'@patricktabar/redrick-react': minor
---

The Redrick DevTools inspector: hover highlights a component, click pins it, and the panel reads its tokens, overrides, states, box and accessibility.

- **Panel** — `FloatingPanel` on glass (500px) over an aurora wash with a dot texture; header with the octopus curl, the bicolor wordmark and the version; element tile with `ELEMENT`, the component name, the pin glyph, a `Status` for the override count and the tag line; an alignment `ProgressBar` (`100 × OK / total`, success at 100, warning below, danger under 50); the standard `Tabs` (enclosed, small, full width) `Tokens | States | A11y | Box` with subtle count badges; a `Keyboard` footer for the platform (`Ctrl Alt Shift D` / `⌘ ⌥ ⇧ D`).
- **Readings** — Tokens (`Property · Token / Value · Source`, ✓/⚠, `STYLE` / `CLASS` overrides), States (`data-*` / `aria-*`), Box (size, margin, padding, border, box-sizing), A11y (role, name, focusability, label association, contrast with WCAG level from `axe-core` loaded on demand).
- **Activation** — in production the tool turns on with `?rdkDevTools=1` (no storage); the shortcut adds and removes the parameter; `force` stays for Storybook and docs. Default shortcut is now `Ctrl+Alt+Shift+D` (on macOS `⌘⌥⇧D`).
- Adds `axe-core` as a dependency of `@patricktabar/redrick-react` (imported dynamically only when the inspector opens).
