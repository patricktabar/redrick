---
title: RedrickDevTools
---

# RedrickDevTools

## Purpose

The development window: a glass launcher that inspects components in place, shows the token and contrast
data behind them, and highlights the DOM parts of a family. It lives in the `devtools` subpath of
`@patricktabar/redrick-react` and is opt-in — an app that never imports it ships nothing. For the full
integration guide (Vite, Next.js, the console watermark and the DOM review helpers) see
[Devtools](/docs/guides/devtools).

## Usage

```tsx
import { RedrickDevTools, RedrickProvider } from '@patricktabar/redrick-react/devtools';

createRoot(root).render(
  <RedrickDevTools>
    <App />
  </RedrickDevTools>,
);
```

`RedrickDevTools` renders its children untouched and adds a launcher in the corner; the window opens with
`Ctrl+Alt+Shift+D` (or `?rdkDevTools=1` in production builds). `RedrickProvider` shares the inspected
theme and tokens with a subtree, and the helpers `highlightParts`, `outlineCustom` and `printBanner`
cover the DOM review and console watermark workflows.

## Anatomy

| Export | Responsibility |
| --- | --- |
| `RedrickDevTools` | root wrapper: launcher, floating panel, inspector and tabs |
| `RedrickProvider` | provides the active theme and tokens to a subtree |
| `highlightParts` | outlines every `data-rdk-part` marker on the page |
| `outlineCustom` | outlines a custom selector for review |
| `printBanner` | prints the console watermark |

## Props

`RedrickDevTools` accepts `children`, `shortcut`, `initialOpen` and `defaultTab`; see the guide for the
complete list and the production URL switch.

## Parts

`devtools` (`data-rdk-part="devtools"` on the launcher and panel roots; the DOM root also carries
`data-rdk-devtools-root`).

## Variables

The devtools stylesheet reads the Redrick surface, border and support tokens; it documents no
family-specific variables of its own.
