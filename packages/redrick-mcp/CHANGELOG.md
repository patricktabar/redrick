# @patricktabar/redrick-mcp

## 0.37.0

### Patch Changes

- 292cbe4: Composition pilots for the operational dashboard and search/results archetypes, with reference stories and docs pages. `ActionOverlay.Root` and `PropertyGrid.Root` are now non-enumerable aliases so Storybook's public-name walk can traverse the export graph without overflowing; `search_docs` indexes the pattern pages in `content/docs/patterns`.
- Updated dependencies [2a123ef]
- Updated dependencies [66ec7cd]
- Updated dependencies [df1e837]
- Updated dependencies [fd21efd]
- Updated dependencies [91930ac]
- Updated dependencies [3f349df]
- Updated dependencies [0882356]
- Updated dependencies [4321adc]
- Updated dependencies [292cbe4]
- Updated dependencies [4d589fb]
- Updated dependencies [c82aebc]
- Updated dependencies [e084563]
- Updated dependencies [f11d817]
- Updated dependencies [0742b91]
- Updated dependencies [1475b84]
- Updated dependencies [63a08d2]
- Updated dependencies [79ed4a0]
- Updated dependencies [7c21b22]
- Updated dependencies [26d287c]
- Updated dependencies [1bc9bce]
- Updated dependencies [545f539]
- Updated dependencies [9c9d76d]
  - @patricktabar/redrick-react@0.37.0
  - @patricktabar/redrick-themes@0.37.0
  - @patricktabar/redrick-tokens@0.37.0

## 0.36.0

### Minor Changes

- dd4a532: Catalogue discoverability: aliases, when-to-use, ranked search, suggestions and the CLI `init` fix.
  
  - Every family in the registry now carries 2–5 search aliases and a `whenToUse` line contrasting it with its nearest neighbour; `list_families` returns the aliases and `get_family` returns both.
  - `search_docs` adds family id/name/alias hits and ranks them above page sections, so "tabs navigation links" reaches `tabs-nav`.
  - `get_family` and `get_docs` unknown-family errors include `didYouMean` with the closest ids.
  - `@patricktabar/redrick-react/README.md` points at `@patricktabar/redrick-agents` and the MCP tools/resources from the first lines.
  - `@patricktabar/redrick-agents` CLI: `init` is recognised as the subcommand instead of being used as the target directory, and a missing target folder is created.
- dd4a532: Expose AGENTS.md and DESIGN.md as MCP tools and point every client at them.
  
  `get_agents_md` and `get_design_md` return the two handbook documents as tools, so clients that only surface tools (not resources) can read them. The server's `initialize` instructions and the `build_screen` prompt now start with both documents, and the MCP guide documents the tools, the `redrick://AGENTS.md` / `redrick://DESIGN.md` resources and the handbook-first flow.

### Patch Changes

- Updated dependencies [dd4a532]
- Updated dependencies [c72e743]
  - @patricktabar/redrick-react@0.36.0
  - @patricktabar/redrick-themes@0.36.0
  - @patricktabar/redrick-tokens@0.36.0

## 0.35.0

### Minor Changes

- d237526: Catalogue `devtools` as a family and export its stylesheet.
  
  `RedrickDevTools` is now a registry family like every component family: `list_families`, `get_family` and
  `get_docs` resolve it, the docs page `content/docs/components/devtools.md` ships with the MCP server, and
  `@patricktabar/redrick-react/devtools/styles.css` is an exported entry point so the catalogue's import
  specifier resolves. The MCP tests guard that every exported family (`tabs-nav` and `devtools` included)
  is catalogued.

### Patch Changes

- Updated dependencies [d237526]
  - @patricktabar/redrick-react@0.35.0
  - @patricktabar/redrick-themes@0.35.0
  - @patricktabar/redrick-tokens@0.35.0

## 0.34.0

### Patch Changes

- a33050b: `get_docs("devtools")` resolves to the DevTools guide.
  
  `RedrickDevTools` is a subpath entrypoint documented as a guide, not a registry family, so `get_docs` answered `unknown family "devtools"`. When the id is not a family, `get_docs` now falls back to the guide of the same name and returns it with `kind: "guide"`.
- Updated dependencies [21f88d3]
- Updated dependencies [e3d4b91]
- Updated dependencies [f13894c]
  - @patricktabar/redrick-react@0.34.0
  - @patricktabar/redrick-themes@0.34.0
  - @patricktabar/redrick-tokens@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies [d10e0f6]
  - @patricktabar/redrick-react@0.33.2
  - @patricktabar/redrick-themes@0.33.2
  - @patricktabar/redrick-tokens@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies [888473f]
  - @patricktabar/redrick-react@0.33.1
  - @patricktabar/redrick-themes@0.33.1
  - @patricktabar/redrick-tokens@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [4184fdf]
- Updated dependencies [43f4216]
- Updated dependencies [28c5613]
- Updated dependencies [3881d66]
- Updated dependencies [7c9550e]
- Updated dependencies [1c051a6]
- Updated dependencies [ed1507c]
- Updated dependencies [7c9550e]
- Updated dependencies [6547bba]
  - @patricktabar/redrick-react@0.33.0
  - @patricktabar/redrick-themes@0.33.0
  - @patricktabar/redrick-tokens@0.33.0

## 0.32.1

### Patch Changes

- bd2f764: The brand assets live in one folder, and every surface uses them.
  
  - `brand/`: lockup (colour, dark, mono, white), wordmark (same four), mark (engraving, ink, white, and the tentacle **curl** for small sizes), the sheet, and a README with colours, rules and where each file is used.
  - The mark's small cut is the curl (`octopus-curl*.png`), not the head: the spiral and its suckers read at 24px and below; the head read as a grey lump.
  - Storybook manager and home, the docs navbar (lockup), the home headline (wordmark), the favicon (curl) and social image (sheet), the theme studio topbar (wordmark), and the devtools launcher (curl) all point at `brand/`; the duplicate `octopus.png` copies under `apps/*/static/img` are gone.
  - The Brand page (`content/docs/foundations/brand.md`) documents the files and the rules, served by the site, Storybook and the docs corpus.
- 3772aa5: The catalogue counts agree everywhere: 106 families, 293 parts, 68 tested.
  
  - The docs home said 105 families and the gallery counted its cards — 124, once `Content/Chat`, the Foundations and Tools prose pages with stories, and the charts/data-table from other packages were in the list. Storybook's home prints the registry count; the gallery now does too.
  - `apps/site/scripts/prepare.mjs`: Foundations, Tools and page-less stories (`Content/Chat`) are not families — they no longer enter `families.json`, so the Components gallery no longer shows them as cards.
  - `apps/site/src/components/Gallery.tsx`: the all-sections header shows the registry count (106 families · 293 parts · 68 tested); a section page keeps its own card count.
  - `apps/site/src/pages/index.tsx` and `apps/docs/stories/home.tsx`: family counts read `registry.length` instead of 105 or "ninety-seven".
  - `content/docs/index.md` and `README.md`: 106 families.
  - New guard `tools/docs-counts.mjs` (in `pnpm content:check`): any catalogue-scale claim (≥ 50) of families, parts or tested in `content/docs`, `apps/site/src`, `apps/docs/stories` or the README must equal the registry.
- 896b7e6: The install card in the docs: a window with a package-manager segmented control (npm · yarn · pnpm · bun) and the commands for the selected manager, plus a copy button.
  
  - `content/install-snippets.json` holds the snippets (`core`, `extras`, `mcp`, `start`) as install/run steps; the per-manager verbs (`npm i`/`npx -y`, `yarn add`/`yarn dlx`, `pnpm add`/`pnpm dlx`, `bun add`/`bunx`) are generated, so the four cannot drift.
  - `content/docs` pages use `<!-- install: core -->`; the site rewrites it to `<InstallCard snippet="core" />` (prepare.mjs + MDXComponents), Storybook's DocPage mounts the same component. Getting started, Integration, MCP and the docs home use it instead of a single-manager bash block.
  - The card is a plain React component with a CSS module on Redrick tokens; copy writes the commands without prompts or line continuations; arrow keys move the selection.
- Updated dependencies [bd2f764]
  - @patricktabar/redrick-react@0.32.1
  - @patricktabar/redrick-themes@0.32.1
  - @patricktabar/redrick-tokens@0.32.1

## 0.32.0

### Patch Changes

- 37d6f69: The catalogue knows the devtools subpath.
  
  - New guide **Devtools** (`content/docs/guides/devtools.md`): there is no separate package — `@patricktabar/redrick-react/devtools` carries `<RedrickDevTools/>` (mount, props, `Ctrl+Shift+D`, the production gate and `force`, the `console.info` line), `RedrickProvider` / `hideBanner` / `printBanner` (the watermark goes to `console.info`), and `highlightParts` / `outlineCustom` (both skip the window's own subtree).
  - `guides/integration.md` gains **Development tools**: mount `<RedrickDevTools>` at the root in development — wrapping the app in it, or in `RedrickProvider`, is what prints the watermark.
  - `AGENTS.md` gains **Development tools (development only)** from the generator (`packages/redrick-react/scripts/agents-md.mjs`), so an agent reading only the shipped document sees the provider and the window.
  - Tests: `list_guides` includes `devtools`; `get_guide({ id: 'devtools' })` carries `RedrickDevTools`, `RedrickProvider`, `Ctrl+Shift+D`.
  - Budget: mcp assets 233k → 235k (measured 234.4k); redrick-agents assets 8.0k → 9.0k (measured 8.4k).
- e237cd3: **Getting started** (`content/docs/guides/getting-started.md`): the install walk-through — the packages and `redrick-agents init`, the stylesheets in order, `data-rdk-theme` on `<html>`, the `<RedrickDevTools>` mount in development (`Ctrl+Shift+D`, the production gate and `force`, or `RedrickProvider` for the watermark alone), a first component. The Introduction and the README point at it; the guide is in the MCP corpus as `getting-started`.
- aebd4f6: Pattern: the reference SVG geometry for the textures, three new variants, and a grain that reads.
  
  - 15 of the 18 textures are now SVG masks carrying the reference patterns' own geometry (percent-encoded data URIs filled with `--rdk-pattern-ink`): `polka-dots`, `tiny-checkers`, `stripes`, `noise`, `texture`, `graph-paper`, `diagonal-lines`, `diagonal-stripes`, `squares`, `plus`, `hideout`, `hexagons`, `rain`, `bank-note`, `eyes`. `grid`, `dots` and `checkers` stay gradients. Each tile keeps its SVG's aspect at `size = 16px` (28×49 hexagons, 100×20 bank notes, 40×1 stripes).
  - New variants: `polka-dots`, `tiny-checkers`, `squares`.
  - `noise` was in the variant list with no CSS rule at all, so the surface rendered empty. It is now fractal noise — `feTurbulence` with `stitchTiles`, the red channel as alpha and a linear contrast boost — turned into a mask in the ink token: a grain that reads at any `size`, and, layered over a gradient with `mix-blend-mode: overlay` and a white or black ink, a grainy gradient.
  - `test/pattern.test.tsx`: every variant has a rule that draws something, the grain uses `feTurbulence`, every mask data URI is a standalone SVG with its namespace and a tile box, and each masked variant keeps its SVG aspect.
  - Registry: `pattern` is tested; inventory snapshot `0.32.0` (106 families, 68 tested, 38 built).
  - Docs: eighteen variants, the grain and grainy-gradient recipe, `GrainOnGradient` story.
- Updated dependencies [50f085c]
- Updated dependencies [aebd4f6]
- Updated dependencies [21fd24f]
- Updated dependencies [8cd1ca8]
  - @patricktabar/redrick-react@0.32.0
  - @patricktabar/redrick-themes@0.32.0
  - @patricktabar/redrick-tokens@0.32.0

## 0.31.0

### Minor Changes

- 4ef95f2: `status` now says what a family **is**: `built` (it exports parts) or `tested` (it also has its own
  `packages/redrick-react/test/<id>.test.tsx`). The old vocabulary (`planned` / `styled`) is gone — a
  family with no documented CSS variables was reading as "not built", so 52 of 106 families looked like
  they did not exist.
  
  Documented CSS variables stay where they already were: `vars` on the family, `variables` in
  `get_family`. An empty list is a documentation statement, independent of status: `page` reports
  `status: 'built'` with `vars: []`, and the two fields disagreeing is the correct state.
  
  `plan_page` now blocks a slot only when **no family fills it** (`no family exists for this slot yet`);
  it no longer blocks a slot because its families are `planned`. A dashboard plan returns `Page.Header`
  unblocked. `list_families` describes and filters the new vocabulary (`built | tested`), and the
  coverage gate counts built/tested families instead of styled. A new inventory snapshot, `0.31.0.json`,
  records the 67 tested / 39 built split without rewriting the older snapshots; the loader picks the
  newest snapshot for diffs.

### Patch Changes

- 829c8ed: `plan_page`: a match needs a curated keyword, and the intent lists are parsed as the word lists they are.
  
  - `intent:` was read with the comma splitter, so every list arrived as one string of spaces and `intentHits` was always 0: the archetype was chosen by prose alone. The line is now split on whitespace.
  - A match requires an `intent:` keyword or a word from the pattern's name (`intentHits + nameHits > 0`); a body-only score returns `matched: null` with the alternatives and the words the matcher read (`no pattern keyword matched — the intent words were: …`). An Italian intent no longer returns a confident English archetype.
  - Name hits compare whole words of the pattern's name, not substrings (`per` matched `operate`).
  - Curated lists grew for the verbs these pages are asked for: `record` — review, approve, send, share, edit, close, archive, quote, client; `admin-table` — filter, sort, select, export; `auth` — sign.
  - The tool description and `guides/composition` say the matcher reads English keywords.
- Updated dependencies [2a8d061]
- Updated dependencies [a789af9]
- Updated dependencies [e7996b6]
- Updated dependencies [5cb9321]
- Updated dependencies [cf37cd9]
- Updated dependencies [882514b]
- Updated dependencies [e217ec8]
- Updated dependencies [2a8d061]
- Updated dependencies [4a4cd0f]
- Updated dependencies [2a8d061]
- Updated dependencies [83c3b2a]
- Updated dependencies [18950a8]
- Updated dependencies [1aaea17]
- Updated dependencies [34ab3aa]
- Updated dependencies [4ef95f2]
- Updated dependencies [2a8d061]
- Updated dependencies [baea99d]
- Updated dependencies [f1c6b6c]
- Updated dependencies [76e6453]
- Updated dependencies [2a8d061]
- Updated dependencies [2a8d061]
- Updated dependencies [2a8d061]
- Updated dependencies [2a8d061]
- Updated dependencies [2a8d061]
- Updated dependencies [c7099ae]
- Updated dependencies [2a8d061]
- Updated dependencies [6ca74d1]
- Updated dependencies [d9a09c5]
- Updated dependencies [2a8d061]
- Updated dependencies [4b8de2e]
- Updated dependencies [4ac9748]
- Updated dependencies [0c0bc09]
- Updated dependencies [8d8e5e2]
  - @patricktabar/redrick-react@0.31.0
  - @patricktabar/redrick-themes@0.31.0
  - @patricktabar/redrick-tokens@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies [0985a19]
- Updated dependencies [d12d5bd]
- Updated dependencies [d12d5bd]
- Updated dependencies [c97de2c]
  - @patricktabar/redrick-react@0.30.0
  - @patricktabar/redrick-themes@0.30.0
  - @patricktabar/redrick-tokens@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies [4fe65e1]
  - @patricktabar/redrick-tokens@0.29.0
  - @patricktabar/redrick-react@0.29.0
  - @patricktabar/redrick-themes@0.29.0

## 0.28.0

### Patch Changes

- Updated dependencies [9a7b2d0]
- Updated dependencies [55c9cd4]
- Updated dependencies [9864d72]
  - @patricktabar/redrick-react@0.28.0
  - @patricktabar/redrick-themes@0.28.0
  - @patricktabar/redrick-tokens@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies [611b5fd]
- Updated dependencies [7dce9bf]
  - @patricktabar/redrick-react@0.27.1
  - @patricktabar/redrick-themes@0.27.1
  - @patricktabar/redrick-tokens@0.27.1

## 0.27.0

### Patch Changes

- 88ed461: The MCP server's dependency tree no longer carries a known-vulnerable `hono` in this repository. `@modelcontextprotocol/sdk`
  declares `hono: ^4.11.4`, and the lockfile had resolved 4.13.22 — below the fix for GHSA-fchq-xxfc-3c5m (the AWS Lambda adapters
  put the `Host` header into the request unsanitised; patched at 4.13.26). The workspace override pins `^4.13.26`; 4.13.27 is what
  resolves.
  
  Stated precisely, because an earlier draft of this note was too broad: a consumer installing the package fresh was never stuck —
  the caret range lets npm resolve the current 4.x. What was stale was a lockfile created before 4.13.26, which is the consumer's
  to refresh. The override exists so this repository's audit gate — `audit-surface.mjs`, which walks what actually ships — stays
  honest rather than waved through, and so no lockfile here carries the old version forward.
  
  The four overrides above it in `pnpm-workspace.yaml` are tooling; this one is in the product.
- Updated dependencies [b9e33af]
- Updated dependencies [bbaba7a]
  - @patricktabar/redrick-react@0.27.0
  - @patricktabar/redrick-themes@0.27.0
  - @patricktabar/redrick-tokens@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies [742a1f3]
- Updated dependencies [ec0e9a4]
  - @patricktabar/redrick-react@0.26.0
  - @patricktabar/redrick-themes@0.26.0
  - @patricktabar/redrick-tokens@0.26.0

## 0.25.1

### Patch Changes

- Updated dependencies [d36b76b]
- Updated dependencies [bfc2f2c]
  - @patricktabar/redrick-react@0.25.1
  - @patricktabar/redrick-themes@0.25.1
  - @patricktabar/redrick-tokens@0.25.1

## 0.25.0

### Patch Changes

- b91ad31: `schedule` is now a family the catalogue can describe. The registry row shipped in 0.23.0 with no
  variables and the status `planned`, so `get_family` reported a shipped family as unstyled and
  variable-free, and `list_families { status: 'tested' }` left it out. It now carries the variables its
  stylesheet reads — `--rdk-schedule-hour-height` (the scale `useSchedule({ hourHeight })` writes),
  `--rdk-schedule-columns`, `--rdk-schedule-gutter`, and the `--rdk-schedule-tone-surface` /
  `--rdk-schedule-tone-ink` pair each event block overrides by tone — reports `tested`, and keeps
  `Components/Schedule` as its docs page.
  
  The MCP gains `test/families.test.ts`. It reads the resolved `@patricktabar/redrick-react`'s
  `dist/components/` directory and fails, naming them, on any family `list_families` does not know, on any
  catalogued row the package no longer ships, and on any row without its `./<family>` and
  `./<family>/styles.css` exports. `redrick-mcp/dist` cannot be grepped for family names — the server
  imports the registry rather than inlining it — which is why the gap this guards was invisible to a
  bundle search.
- Updated dependencies [bb1edb9]
- Updated dependencies [a095948]
- Updated dependencies [b91ad31]
- Updated dependencies [1c6608f]
- Updated dependencies [e53d58e]
- Updated dependencies [fbf55e6]
  - @patricktabar/redrick-react@0.25.0
  - @patricktabar/redrick-tokens@0.25.0
  - @patricktabar/redrick-themes@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [57e7075]
- Updated dependencies [17cb928]
- Updated dependencies [f8aad1a]
  - @patricktabar/redrick-react@0.24.0
  - @patricktabar/redrick-themes@0.24.0
  - @patricktabar/redrick-tokens@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies [2547c83]
- Updated dependencies [f014f4f]
- Updated dependencies [15a9eeb]
- Updated dependencies [8a18626]
- Updated dependencies [7c84276]
- Updated dependencies [6c53749]
- Updated dependencies [bde30c7]
- Updated dependencies [4c192fc]
  - @patricktabar/redrick-react@0.23.0
  - @patricktabar/redrick-tokens@0.23.0
  - @patricktabar/redrick-themes@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [51a58d8]
  - @patricktabar/redrick-tokens@0.22.0
  - @patricktabar/redrick-react@0.22.0
  - @patricktabar/redrick-themes@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [66c9a8c]
  - @patricktabar/redrick-react@0.21.0
  - @patricktabar/redrick-themes@0.21.0
  - @patricktabar/redrick-tokens@0.21.0

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.
- Updated dependencies [9ad9eb1]
  - @patricktabar/redrick-tokens@0.20.1
  - @patricktabar/redrick-themes@0.20.1
  - @patricktabar/redrick-react@0.20.1

## 0.20.0

### Patch Changes

- 53ad19e: `check_snippet` read a hex literal by shape alone, so `(#1014)` in a doc comment was a colour and a file with one ticket
  reference could not be checked at all: franco's tree produced 279 matches, 276 of them issue numbers.
  
  The rule is now shape **and** context — comments are stripped first; six and eight digits are always a colour; three and
  four digits only when they carry a letter (`#fff`) or sit where a colour is painted (`className=`, `style=`,
  `fill=`, `stroke=`, `color:`, `background:`, or inside `[…]`).
  
  Two things that cannot be tokens become **warnings** rather than errors: manifest metadata (`themeColor`,
  `background_color`, `theme_color`, `msapplication-TileColor`), because a manifest cannot reference a custom property,
  and `rgb()`/`hsl()` literals, because a shadow legitimately spells `rgba(0 0 0 / .08)`.
  
  Measured on franco's own tree at the gate's scope (354 files, `^(app|components|lib|stories)/.*\.(ts|tsx|mjs)$`): the old
  rule reported 279 matches; the new one reports **11 errors**, all of them real colour values in files that style live UI,
  and 11 warnings (8 `rgb()`/`hsl()` + 3 manifest).
  
  Documented loosening: `const TINT = "#000"` stops being an error, because an all-digit short literal with no colour
  context is indistinguishable from an issue reference. The six-digit spelling is unaffected and remains the way to write
  it.
- Updated dependencies [38772be]
  - @patricktabar/redrick-tokens@0.20.0
  - @patricktabar/redrick-react@0.20.0
  - @patricktabar/redrick-themes@0.20.0

## 0.19.0

### Patch Changes

- Updated dependencies [fcb7a34]
  - @patricktabar/redrick-react@0.19.0
  - @patricktabar/redrick-themes@0.19.0
  - @patricktabar/redrick-tokens@0.19.0

## 0.18.0

### Patch Changes

- 8170738: `check_snippet` and `migrate_classes` judged a class by its **name**, so the form the brief prescribes —
  `border-[color:var(--rdk-color-border-subtle)]`, `rounded-[var(--rdk-radius-control)]` — was reported as "no Redrick
  equivalent". A gate that flags correct code teaches people to ignore the gate.
  
  Three rules by shape, in this order:
  
  - an **arbitrary value holding a token** resolves to the token, and the token is checked against the shipped set; a
    typo is still reported, and with suggestions, because that is the failure that matters
  - **variants** (`group-focus-within:`) are stripped from the head only — the colon inside `[color:var(--rdk-x)]` is
    part of the value, and splitting on it was how the class fell through in the first place
  - **layout utilities** (`shrink-0`, `flex`, `items-center`) carry no design decision and are neither mapped nor
    unmapped
- Updated dependencies [8170738]
  - @patricktabar/redrick-react@0.18.0
  - @patricktabar/redrick-themes@0.18.0
  - @patricktabar/redrick-tokens@0.18.0

## 0.17.1

### Patch Changes

- 5ce8a1d: `turbo.json` declares `content/**` as a build output, so a turbo cache hit restores the documentation the server
  ships instead of only the compiled JavaScript.
  
  The defect it fixes was invisible from a working tree: after a cache hit the build log still said *"162 files
  shipped with the server"*, while the disk had no `content/` at all. A fresh clone with a warm cache packed an MCP
  tarball with no docs, patterns or parity analysis. `release.mjs verify` refuses that tarball, so it failed closed —
  but at the moment a release was being prepared, and only because a second check knew what the first had claimed.
  
  Found by running the gate in a throwaway worktree, which is the only place the stale state is absent.
- 5b295bf: The guide ids no longer carry an extension: `list_guides` answered `accessibility.md` where an agent expects
  `accessibility`, so a request by name — `forms`, `data-tables` — matched nothing. Both `.md` and `.mdx` are
  handled, and there is a test that asks for the two guides by name.
  
  Two dependency advisories that reached this package are gone: `cross-spawn` (critical, through the MCP SDK) is
  pinned to its fixed minor, and `zod` moves to 4, which the SDK already accepts, leaving one copy in the tree.
- Updated dependencies [2f345c3]
  - @patricktabar/redrick-react@0.17.1
  - @patricktabar/redrick-themes@0.17.1
  - @patricktabar/redrick-tokens@0.17.1

## 0.17.0

### Patch Changes

- Updated dependencies [392ae6e]
- Updated dependencies [f8fad43]
- Updated dependencies [2017a3a]
- Updated dependencies [e0b5b9e]
  - @patricktabar/redrick-react@0.17.0
  - @patricktabar/redrick-themes@0.17.0
  - @patricktabar/redrick-tokens@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [45fc543]
- Updated dependencies [c2667a4]
  - @patricktabar/redrick-react@0.16.0
  - @patricktabar/redrick-themes@0.16.0
  - @patricktabar/redrick-tokens@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [7ff7bb8]
  - @patricktabar/redrick-react@0.15.0
  - @patricktabar/redrick-themes@0.15.0
  - @patricktabar/redrick-tokens@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [c5b1f51]
  - @patricktabar/redrick-react@0.14.0
  - @patricktabar/redrick-themes@0.14.0
  - @patricktabar/redrick-tokens@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [dc42c3a]
- Updated dependencies [0a826a8]
- Updated dependencies [0a826a8]
  - @patricktabar/redrick-react@0.13.0
  - @patricktabar/redrick-tokens@0.13.0
  - @patricktabar/redrick-themes@0.13.0

## 0.11.0

### Patch Changes

- Updated dependencies [e12dedd]
  - @patricktabar/redrick-react@0.11.0
  - @patricktabar/redrick-themes@0.11.0
  - @patricktabar/redrick-tokens@0.11.0

## 0.10.0

### Patch Changes

- Updated dependencies [4315834]
  - @patricktabar/redrick-react@0.10.0
  - @patricktabar/redrick-themes@0.10.0
  - @patricktabar/redrick-tokens@0.10.0

## 0.9.0

### Patch Changes

- @patricktabar/redrick-react@0.9.0
  - @patricktabar/redrick-themes@0.9.0
  - @patricktabar/redrick-tokens@0.9.0

## 0.8.0

### Patch Changes

- @patricktabar/redrick-react@0.8.0
  - @patricktabar/redrick-themes@0.8.0
  - @patricktabar/redrick-tokens@0.8.0

## 0.7.1

### Patch Changes

- Updated dependencies [c893c90]
  - @patricktabar/redrick-react@0.7.1
  - @patricktabar/redrick-themes@0.7.1
  - @patricktabar/redrick-tokens@0.7.1

## 0.7.0

### Patch Changes

- Updated dependencies [4bd3c74]
- Updated dependencies [66dc27d]
- Updated dependencies [0d45d77]
- Updated dependencies [63ac569]
- Updated dependencies [5c5564e]
- Updated dependencies [dace682]
- Updated dependencies [7db388c]
- Updated dependencies [0cf3303]
- Updated dependencies [ec7fba7]
- Updated dependencies [e6f5e39]
- Updated dependencies [c80367c]
- Updated dependencies [748a303]
- Updated dependencies [4840cc1]
- Updated dependencies [015fb92]
- Updated dependencies [12847f8]
- Updated dependencies [dfcaad2]
- Updated dependencies [5cf2fb9]
  - @patricktabar/redrick-react@0.7.0
  - @patricktabar/redrick-themes@0.7.0
  - @patricktabar/redrick-tokens@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [3c3e30c]
- Updated dependencies [a1e6b37]
- Updated dependencies [d0eed6e]
  - @patricktabar/redrick-tokens@0.6.0
  - @patricktabar/redrick-themes@0.6.0
  - @patricktabar/redrick-react@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [6564bc0]
  - @patricktabar/redrick-react@0.5.0
  - @patricktabar/redrick-themes@0.5.0
  - @patricktabar/redrick-tokens@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [da80470]
- Updated dependencies [7942c46]
- Updated dependencies [e98de4e]
- Updated dependencies [ea6479e]
- Updated dependencies [0c402ae]
  - @patricktabar/redrick-tokens@0.4.0
  - @patricktabar/redrick-react@0.4.0
  - @patricktabar/redrick-themes@0.4.0

## 0.3.0

### Minor Changes

- d8c4867: `check_plan` stops passing code it cannot measure. A snippet is linted and the result now carries
  `structural: false` with an `ok: false` unless a declared `sections` plan is passed, because order, rhythm
  and blocked slots are not in a snippet — the false green the tool shipped with. Two ratified composition
  rules join the lint: a destructive menu item must be last, and a form keeps one label capitalisation.
- 2bb1513: `diff_families({ from_version })`: what changed between a released version and the running one — families whose
  status flipped, families added or removed, and parts added or removed. The snapshots ship with the package
  (`inventory/<version>.json`, generated from the registry as code, not parsed from source) and the release
  workflow writes one per release, so the next release can always be diffed against the last.
- 6a349df: `migrate_classes({ code, consumer })`: the mechanical half of a migration. Reads `className` strings, returns
  the imports to add (exact specifier per family, from the same element table `migrate_html` uses), the
  class→token substitutions from the consumer mapping, and the classes it could not map — listed separately,
  never dropped. The caller applies the diff.
- 4a12d4b: `plan_page` now answers "can I build this today?" per slot: each section carries the family that fills it and
  that family's status, `blocked` names the slots that cannot be built (no family exists, or every candidate
  is `planned`), and `buildable` says whether the page can be finished. The consumer was auditing 94 families
  by hand to learn that a list page has no pagination, filter bar or empty state.
- 1ddc44b: Neutral chroma is a facet. `neutralChroma` (0–1, default 1) multiplies the OKLCH chroma of the neutral
  ramp only — accent, success, warning, danger and info keep theirs — and is applied before the gamut clamp.
  At the default every shipped preset regenerates byte-identical, so existing themes, links and token sheets
  do not move; at 0 the neutrals are a true grey (C ≤ 0.002).
  
  Shipping with it: **`vercel`** (light + dark), the neutral reference — near-zero chroma neutrals, thin
  borders, one restrained accent (`#737373` / `#0070f3`). The preset library is now 28 variants across 14
  families, and the regenerated preset files pick up the `info` ramp the emitter gained after 0.2.0 — that
  diff is a catch-up, not a colour change to the existing families. The Studio gains a «Neutral chroma»
  slider that travels in the share link, the DTCG export and Copy CSS; `generate_theme` accepts the facet
  and `get_preset` reports the value the family was generated with.

### Patch Changes

- Updated dependencies [b53d0f6]
- Updated dependencies [57bebb8]
- Updated dependencies [1ddc44b]
- Updated dependencies [29b4b68]
- Updated dependencies [40b09af]
- Updated dependencies [accc2ea]
- Updated dependencies [ca87073]
- Updated dependencies [2cffeac]
- Updated dependencies [984e58b]
  - @patricktabar/redrick-react@0.3.0
  - @patricktabar/redrick-themes@0.3.0
  - @patricktabar/redrick-tokens@0.3.0

## 0.2.0

### Minor Changes

- b630546: The server now matches the plan's surface: **10 tools, 4 resource kinds, 2 prompts**.
  
  - `get_token` returns one property by name, so an agent stops guessing `--rdk-*` spellings.
  - `get_docs` serves the MDX page a family ships with — purpose, anatomy, recipes, accessibility —
    which answers "how is this used" better than the parts list does.
  - `audit_theme` returns the contrast pairs for two brand colours without emitting CSS.
  - `redrick://docs/{id}` joins the resources; `build_screen` and `audit_palette` are prompts that
    sequence families → docs → tokens → `check_snippet`, and seeds → audit → generate respectively.
  - `check_snippet` now also rejects an import the family does not export, and has a fixture corpus
    (seven bad snippets, one good) that runs in the suite.
- 5306864: Three tools and three resources join the server, all answering from built artifacts:
  
  - `list_presets` / `get_preset` expose the 24 shipped variants and the tokens each one overrides, so an
    agent can reference a real theme instead of inventing seeds.
  - `check_snippet` reviews TSX against the published surface: unknown families, unexported parts,
    direct `react-aria-components` imports and literal colours come back as errors and warnings.
  - resources `redrick://family/{id}`, `redrick://preset/{id}` and `redrick://tokens/{prefix}` serve the
    same data for clients that prefer reading documents over calling tools.

### Patch Changes

- Updated dependencies [7027a05]
- Updated dependencies [f46f3f9]
- Updated dependencies [d8eafe5]
- Updated dependencies [54784fb]
- Updated dependencies [5bc8702]
- Updated dependencies [bb7d752]
- Updated dependencies [ee8e5af]
- Updated dependencies [142ed90]
- Updated dependencies [f4974b3]
- Updated dependencies [f7f9f77]
- Updated dependencies [ba55353]
- Updated dependencies [057359c]
- Updated dependencies [2c49128]
- Updated dependencies [df9a482]
- Updated dependencies [2973463]
- Updated dependencies [e8e1cbd]
- Updated dependencies [384501b]
- Updated dependencies [c750698]
- Updated dependencies [0ef6dea]
- Updated dependencies [370f851]
- Updated dependencies [f6723a2]
- Updated dependencies [a658644]
- Updated dependencies [f43f1d2]
- Updated dependencies [ca802e8]
  - @patricktabar/redrick-tokens@0.2.0
  - @patricktabar/redrick-react@0.2.0
  - @patricktabar/redrick-themes@0.2.0
