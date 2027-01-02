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
inspector — a `FloatingPanel` on glass over an aurora wash with a dot texture. Hovering a Redrick component
highlights it with a dashed ring four pixels off its box and a tag with the component name; a click pins the
selection (page clicks and Enter are blocked while inspecting), `Esc` or **Release** releases it.

| Prop | Default | | |
| --- | --- | --- | --- |
| `defaultOpen` | `false` | open the panel on mount | |
| `shortcut` | `'Ctrl+Alt+Shift+D'` | chord that toggles the panel; on macOS `⌘⌥⇧D` and `Ctrl` is accepted in place of `⌘` | |
| `tokenPrefix` | `'--rdk-'` | prefix of the tokens the panels read | |
| `themes` | — | theme names for the switcher: the package cannot know which theme sheets the app loaded | |
| `force` | `false` | render in a production build too — staging, QA, docs | |
| `hideBanner` | `false` | keep the console watermark out when children are wrapped | |

In a production build (`process.env.NODE_ENV === 'production'`) the component returns only its children unless
the address carries `?rdkDevTools=1` (or `true`). Nothing is written to cookies or storage: the shortcut adds
and removes the parameter, keeping path, hash and the other parameters, and puts it back if a navigation drops
it while the tool is on. On mount it writes one `console.info` line with the chord that toggles it.

## The panel

- **Element tile** — `ELEMENT`, the component name (`<Select>`), the pin glyph and the override count as a
  `Status` whose tone matches the alignment bar, and the tag line (`button.rdk-select__trigger`).
- **Alignment bar** — `100 × OK / total` over the properties the Tokens tab inspects: 100 is green, 50–99
  warning, below 50 danger. A property is OK when its value comes from the component's own token/default rule;
  an inline style or a non-`rdk-` class makes it overridden.
- **Tabs** — `Tokens | States | A11y | Box` (enclosed, small), each with its row count.
  - **Tokens** — property, token and resolved value stacked, and the source (`default`, `STYLE`, `CLASS`).
  - **States** — the `data-*` and `aria-*` attributes on the part and its root.
  - **A11y** — role, accessible name, focusability, label association and the contrast ratio with its WCAG
    level. Contrast and the accessibility checks run through `axe-core` (installed with `@patricktabar/redrick-react`, no separate install) on the selected element only, loaded
    when the tool is on; gradients and images report `N/A`.
  - **Box** — width, height, margin, padding, border width and `box-sizing`.
- **Footer** — `Esc` releases the pin; the toggle chord is drawn with `Keyboard` keycaps for the platform.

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
