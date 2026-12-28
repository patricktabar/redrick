---
title: Devtools
---

# Devtools

The development window, the console watermark and the two DOM review helpers. Everything lives in the
`devtools` subpath of `@patricktabar/redrick-react` — **there is no separate package to install**:

```ts
import { RedrickDevTools, RedrickProvider, printBanner, highlightParts, outlineCustom } from '@patricktabar/redrick-react/devtools';
```

The subpath is not in the barrel and is excluded from the size budget: an app that never imports it does not
download it, and one that imports it only in development ships nothing.

## Mount the window

```tsx
// src/main.tsx (Vite) — or a dev-only client boundary in Next.js
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

createRoot(root).render(
  <RedrickDevTools>
    <App />
  </RedrickDevTools>,
);
```

`<RedrickDevTools/>` renders its children untouched and adds a glass disc in the corner that opens the
inspection panel — a `FloatingPanel` on glass, an identity tile, segmented tabs (`Tokens | States | Box | A11y`)
and an overlay `ScrollArea`. `Ctrl+Shift+D` toggles the panel; `shortcut` overrides it.

| Prop | Default | |
| --- | --- | --- |
| `defaultOpen` | `false` | open the panel on mount |
| `shortcut` | `'Ctrl+Shift+D'` | chord that toggles the panel (`parseShortcut` reads it) |
| `tokenPrefix` | `'--rdk-'` | prefix of the tokens the panels read |
| `themes` | — | theme names for the switcher: the package cannot know which theme sheets the app loaded |
| `force` | `false` | render in a production build too — staging, QA, docs |
| `hideBanner` | `false` | keep the console watermark out when children are wrapped |

In a production build (`process.env.NODE_ENV === 'production'`) the component returns only its children: the
panel and its listeners are not rendered, and a bundler removes the branch. Mount it in development only, or
pass `force` where QA needs it. On mount it writes one `console.info` line with the chord that toggles it.

## The watermark

`<RedrickDevTools>` with children prints the console watermark once, exactly as `RedrickProvider` does. If you
do not want the window, the provider alone is enough:

```tsx
import { RedrickProvider } from '@patricktabar/redrick-react/devtools';

<RedrickProvider hideBanner={import.meta.env.PROD}>
  <App />
</RedrickProvider>;
```

`printBanner()` writes the same block on demand and returns an unsubscribe for the scheme listener (the banner
re-prints when the console flips light and dark). It goes to `console.info`, not `console.log`: the watermark
is a notice, and a console filter that hides verbose logs still shows it.

## DOM review helpers

- `highlightParts(container?)` boxes every `[data-rdk-part]` in the page (or inside `container`) and labels each
  box with the part name. It returns a cleanup function.
- `outlineCustom(container?)` outlines the elements a product added inside a Redrick tree — an unnamed wrapper, a
  hand-rolled separator, an icon box — marks them `data-rdk-custom`, and lists them in the console. It returns
  a cleanup function.

Both skip the devtools window itself (`[data-rdk-devtools-root]`) and the overlay they draw with
(`[data-rdk-devtools]`), so running them never boxes the tool's own controls.
