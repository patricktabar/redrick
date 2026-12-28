---
'@patricktabar/redrick-mcp': patch
'@patricktabar/redrick-agents': patch
---

The catalogue knows the devtools subpath.

- New guide **Devtools** (`content/docs/guides/devtools.md`): there is no separate package — `@patricktabar/redrick-react/devtools` carries `<RedrickDevTools/>` (mount, props, `Ctrl+Shift+D`, the production gate and `force`, the `console.info` line), `RedrickProvider` / `hideBanner` / `printBanner` (the watermark goes to `console.info`), and `highlightParts` / `outlineCustom` (both skip the window's own subtree).
- `guides/integration.md` gains **Development tools**: mount `<RedrickDevTools>` at the root in development — wrapping the app in it, or in `RedrickProvider`, is what prints the watermark.
- `AGENTS.md` gains **Development tools (development only)** from the generator (`packages/redrick-react/scripts/agents-md.mjs`), so an agent reading only the shipped document sees the provider and the window.
- Tests: `list_guides` includes `devtools`; `get_guide({ id: 'devtools' })` carries `RedrickDevTools`, `RedrickProvider`, `Ctrl+Shift+D`.
- Budget: mcp assets 233k → 235k (measured 234.4k); redrick-agents assets 8.0k → 9.0k (measured 8.4k).
