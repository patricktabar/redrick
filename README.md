# Redrick

[![M8ven Score](https://m8ven.ai/badge/mcp/patricktabar-redrick-nuq4tf?v=8f7d12ea1144aa43aa85fbb17bcff3de)](https://m8ven.ai/mcp/patricktabar-redrick-nuq4tf?s=readme)

![Redrick. A design system your agent can read](docs/assets/readme-hero.png)

A generalist, token-driven design system for React — built on React Aria, plain CSS and CSS custom properties.

> **Status: 0.x, published.** Tokens, the theme engine and all 106 component families are built and tested;
> the docs, theme studio, example app and MCP server run. Nine packages are on npm — `pnpm add
> @patricktabar/redrick-react` is enough to start — and the surface is still moving: a minor can change how
> something looks or add an export, a patch is a fix.

## What makes it generalist

- **Every component is a thin layer over [React Aria](https://react-spectrum.adobe.com/react-aria/)** — behaviour,
  focus management, keyboard and i18n come from RAC; Redrick owns the visuals.
- **The stylesheet is the API.** Components are styled by CSS variables and `data-*` attributes, so any consumer
  can retheme or extend without forking.
- **Four override levels**, from coarse to surgical: theme attribute → semantic variable → component variable →
  `className`.
- **Every family is a conformance unit** — same parts convention, same axes, same test harness, enforced by a
  coverage gate that fails when React Aria ships something we have not styled.

## Packages

| Package                              | Purpose                                                       | State       |
| ------------------------------------ | ------------------------------------------------------------- | ----------- |
| `@patricktabar/redrick-tokens`       | DTCG tokens → `tokens.css`, `tokens.json`, per-theme CSS      | built       |
| `@patricktabar/redrick-fonts`        | Inter, Source Serif 4, JetBrains Mono (self-hosted, OFL)      | built       |
| `@patricktabar/redrick-themes`       | OKLCH palette synthesis, contrast audit, theme emitter        | built       |
| `@patricktabar/redrick-react`        | Components, subpath per family (`/button`, `/dialog`, …)      | 106 families |
| `@patricktabar/redrick-react-charts` | Recharts wrapper, token-driven                                | built       |
| `@patricktabar/redrick-mcp`          | MCP server exposing the registry, tokens and themes to agents | 20 tools    |
| `apps/docs`                          | Storybook 10 on Rsbuild                                       | running     |
| `apps/theme-studio`                  | Theme studio (authoring + validation)                         | running     |
| `apps/example`                       | Consumer console: table, form, dialog, both schemes           | running     |

## Quick start

```bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
```

The Getting started guide walks from an empty app to a rendered control — the stylesheets in order, the
`data-rdk-theme` attribute, the devtools window and a first component:
[`content/docs/guides/getting-started.md`](content/docs/guides/getting-started.md). The full stylesheet order, the
React Server Component boundary (every family ships `'use client'`) and the Next / Vite / Remix snippets are in
the Integration guide: [`content/docs/guides/integration.md`](content/docs/guides/integration.md).

Mount the devtools window once in development: it prints the console watermark and opens the inspection panel
(`Ctrl+Alt+Shift+D`). It is a subpath of the same package — nothing extra to install — and in a production build it
renders only your app (`force` keeps it for staging and QA):

```tsx
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

<RedrickDevTools>
  <App />
</RedrickDevTools>;
```

Wrapping the app in it — or in `RedrickProvider`, which prints the watermark alone — is what puts the watermark
in the console. The details are in the Devtools guide:
[`content/docs/guides/devtools.md`](content/docs/guides/devtools.md).

```tsx
import '@patricktabar/redrick-tokens/tokens.css';
import { Button } from '@patricktabar/redrick-react/button';
import '@patricktabar/redrick-react/button/styles.css';

<Button onPress={save}>Save</Button>
<Button emphasis="outline" tone="neutral">Cancel</Button>
```

Themes are attribute-scoped and need no JavaScript:

```html
<html data-rdk-theme="redrick-dark"></html>
```

Or pick a scheme and let a theme provide the variant:

```html
<html
  data-rdk-palette="redrick"
  data-rdk-scheme="dark"
></html>
```

Override anything, in this order of preference:

```css
/* 1. semantic token — re-themes every component */
[data-rdk-theme='light'] {
  --rdk-color-accent-bg: #0f766e;
}

/* 2. component token — one family only */
.checkout .rdk-button {
  --rdk-button-radius: 999px;
}
```

## Repository layout

```
packages/redrick-tokens      token source (DTCG JSON) + Style Dictionary build
packages/redrick-themes      palette synthesis, audit, theme emitter
packages/redrick-react       components, registry, conformance tests
apps/docs                    Storybook (rsbuild)
tools/                       coverage gate, scaffold, docs checks
```

## Development

```bash
pnpm install
pnpm build            # tokens first, then every package (turbo)
pnpm check            # typecheck + tests + coverage gate
pnpm docs             # Storybook on http://localhost:6006
pnpm format
```

Requires Node ≥ 24 and pnpm 12.

## Documentation

- Storybook (`pnpm docs`) — component pages, foundation pages, guides.
- `AGENTS.md` — the working rules an agent (or a new contributor) must follow.
- `CONTRIBUTING.md` — how to add a component.

## License

MIT — see `LICENSE`. Every published package carries the same file and the same `license` field.
