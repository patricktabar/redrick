# @patricktabar/redrick-agents

## 0.37.0

No changes in this release.

## 0.36.0

### Patch Changes

- dd4a532: Catalogue discoverability: aliases, when-to-use, ranked search, suggestions and the CLI `init` fix.
  
  - Every family in the registry now carries 2–5 search aliases and a `whenToUse` line contrasting it with its nearest neighbour; `list_families` returns the aliases and `get_family` returns both.
  - `search_docs` adds family id/name/alias hits and ranks them above page sections, so "tabs navigation links" reaches `tabs-nav`.
  - `get_family` and `get_docs` unknown-family errors include `didYouMean` with the closest ids.
  - `@patricktabar/redrick-react/README.md` points at `@patricktabar/redrick-agents` and the MCP tools/resources from the first lines.
  - `@patricktabar/redrick-agents` CLI: `init` is recognised as the subcommand instead of being used as the target directory, and a missing target folder is created.

## 0.35.0

No changes in this release.

## 0.34.0

No changes in this release.

## 0.33.2

No changes in this release.

## 0.33.1

No changes in this release.

## 0.33.0

No changes in this release.

## 0.32.1

No changes in this release.

## 0.32.0

### Patch Changes

- 37d6f69: The catalogue knows the devtools subpath.
  
  - New guide **Devtools** (`content/docs/guides/devtools.md`): there is no separate package — `@patricktabar/redrick-react/devtools` carries `<RedrickDevTools/>` (mount, props, `Ctrl+Shift+D`, the production gate and `force`, the `console.info` line), `RedrickProvider` / `hideBanner` / `printBanner` (the watermark goes to `console.info`), and `highlightParts` / `outlineCustom` (both skip the window's own subtree).
  - `guides/integration.md` gains **Development tools**: mount `<RedrickDevTools>` at the root in development — wrapping the app in it, or in `RedrickProvider`, is what prints the watermark.
  - `AGENTS.md` gains **Development tools (development only)** from the generator (`packages/redrick-react/scripts/agents-md.mjs`), so an agent reading only the shipped document sees the provider and the window.
  - Tests: `list_guides` includes `devtools`; `get_guide({ id: 'devtools' })` carries `RedrickDevTools`, `RedrickProvider`, `Ctrl+Shift+D`.
  - Budget: mcp assets 233k → 235k (measured 234.4k); redrick-agents assets 8.0k → 9.0k (measured 8.4k).

## 0.31.0

No changes in this release.

## 0.30.0

No changes in this release.

## 0.29.0

No changes in this release.

## 0.28.0

No changes in this release.

## 0.27.1

No changes in this release.

## 0.27.0

No changes in this release.

## 0.26.0

No changes in this release.

## 0.25.1

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

No changes in this release.

## 0.23.0

No changes in this release.

## 0.22.0

No changes in this release.

## 0.21.0

No changes in this release.

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.

## 0.20.0

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.1

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.0

No changes in this release.

## 0.11.0

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.0

No changes in this release.

## 0.8.0

No changes in this release.

## 0.7.1

No changes in this release.

## 0.7.0

No changes in this release.

## 0.6.0

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

No changes in this release.
