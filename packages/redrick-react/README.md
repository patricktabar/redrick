# @patricktabar/redrick-react

108 component families on React Aria, styled with plain CSS custom properties. One subpath per family,
so a page pays for the components it renders and nothing else.

```bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
```

**New here — human or agent?** Read `@patricktabar/redrick-agents` first: `AGENTS.md` (install, imports,
the rules most often broken, the full inventory) and `DESIGN.md` (tokens, type roles, radii, spacing,
recipes). With the MCP server (`@patricktabar/redrick-mcp`) read them with `get_agents_md` /
`get_design_md`, or as the resources `redrick://AGENTS.md` / `redrick://DESIGN.md`; the server's
initialize instructions point at both.

```tsx
import { Button } from '@patricktabar/redrick-react/button';
import '@patricktabar/redrick-react/styles.css';   // once, after the token stylesheets

<Button tone='accent'>Deploy</Button>;
```

| Entry | What it gives you |
| --- | --- |
| `@patricktabar/redrick-react/<family>` | one family: `button`, `dialog`, `data-table`, `text-field`, … |
| `@patricktabar/redrick-react/<family>/styles.css` | that family's CSS alone, if you prefer to split it |
| `@patricktabar/redrick-react/styles.css` | every family in one sheet |
| `@patricktabar/redrick-react/registry` | the family list as data — readable from a server component |

Every module ships `'use client'`: React Aria owns focus, press and collection state, so the components
are client components by nature. Put them behind a client boundary in an App Router tree; reading the
registry is safe on the server.

Semantic tones are `neutral`, `accent`, `danger`, `success`, `warning` and `info`; surfaces are `raised`,
`surface`, `canvas`, `sunken`, with `field` on the canvas step. Nothing is inline-styled and no class
names are generated at runtime: the CSS is static, so it works behind a strict CSP and with SSR without
a flash.

## Pairs with

`@patricktabar/redrick-tokens` and `@patricktabar/redrick-fonts` are required; `@patricktabar/redrick-data-table` and `@patricktabar/redrick-react-charts` are separate because of their weight. `@patricktabar/redrick-agents` ships the two handbook documents, and `@patricktabar/redrick-mcp` serves the catalogue, the tokens and both documents to agents.

---

Part of Redrick. MIT.
