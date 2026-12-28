---
title: Getting started
sidebar_position: 1
---

# Getting started

From an empty React 19 app to a rendered Redrick control with the devtools watching: five steps, in the order
that works.

## 1. Install

```bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
# add what you use
pnpm add @patricktabar/redrick-react-charts @patricktabar/redrick-data-table @patricktabar/redrick-formats
```

React 19 is a peer dependency. Every family is its own subpath (`@patricktabar/redrick-react/button`), so a
page pays for the components it renders and nothing else. If an agent writes the code, add the two documents it
reads first:

```bash
npx -y @patricktabar/redrick-agents init
```

## 2. Import the stylesheets, in this order

```ts
// 1. faces first
import '@patricktabar/redrick-fonts/figtree.css';
import '@patricktabar/redrick-fonts/geist-mono.css';

// 2. the scale, then one theme — or themes/index.css when the app offers a switcher
import '@patricktabar/redrick-tokens/tokens.css';
import '@patricktabar/redrick-tokens/themes/ember-light.css';

// 3. the families you install
import '@patricktabar/redrick-react/styles.css';
```

Faces, then the scale, then one theme, then the families. Importing `tokens.css` after a theme file — or a
family before the tokens — is behind most "everything is grey" first renders. **Integration** has the full order
with charts and data-table, plus the single-sheet-per-family alternative.

## 3. Set the theme attribute

```html
<html lang="en" data-rdk-theme="ember-light">
```

Without `data-rdk-theme` the page renders on the fallback ramp: grey, and 40px tall. A theme chosen at runtime is
decided on the server and rendered as the attribute, not set in an effect. `data-rdk-density="spacious"` on a
subtree is the density lever; density is an attribute, not a theme.

## 4. Wrap the app: the devtools window

Mount `<RedrickDevTools>` once at the root in development. It renders the app untouched and adds the console
watermark and the inspection window — a glass disc in the corner, `Ctrl+Shift+D` toggles the panel:

```tsx
// src/main.tsx — Vite; in Next.js put it in a small 'use client' boundary the layout renders
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

createRoot(document.getElementById('root')!).render(
  <RedrickDevTools>
    <App />
  </RedrickDevTools>,
);
```

There is no separate package to install: the `devtools` subpath is part of `@patricktabar/redrick-react`, is not
in the barrel and is excluded from the size budget. In a production build the component returns only its
children — pass `force` where staging or QA needs the window.

Wrapping the app in `<RedrickDevTools>` (or in `RedrickProvider`, which prints the watermark alone) is what puts
the watermark in the console; an app that skips both never shows it. **Devtools** has the props, the provider and
the DOM review helpers (`highlightParts`, `outlineCustom`).

## 5. Render a component

```tsx
import { Button } from '@patricktabar/redrick-react/button';

<Button tone='accent'>Save</Button>;
```

Behaviour — focus, keyboard, ARIA — comes from React Aria; appearance comes from `--rdk-*` tokens and `data-*`
state attributes. Do not add a utility layer beside it and do not write a hex value in application code: the
contract is the variable.

## Where to go next

- **[Integration](/docs/guides/integration/)** — the full stylesheet order, RSC, Next.js, Vite, Remix.
- **[Theming](/docs/guides/theming/)** — presets, the generator, `data-rdk-theme` at runtime.
- **[Devtools](/docs/guides/devtools/)** — the window, the watermark, the DOM helpers.
- **[Components](/docs/components)** — a family at a time: parts, usage, and the rules it keeps.
- **[MCP](/docs/mcp)** — the same knowledge, answerable by an agent.
