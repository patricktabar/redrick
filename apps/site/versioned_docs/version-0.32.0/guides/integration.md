---
title: Integration
---

# Integration

Six stylesheets, one attribute on `<html>`, and a boundary you have to know about. This page is the
order that works, with the three setups people actually use.

## Install

```bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-fonts
# add what you use
pnpm add @patricktabar/redrick-react-charts @patricktabar/redrick-data-table @patricktabar/redrick-formats
```

React 19 is a peer dependency. Every family is imported by subpath (`@patricktabar/redrick-react/button`),
so a page pays for the components it renders and nothing else.

## The stylesheet order

Cascade layers decide most of this, but the unlayered rules — density and `prefers-reduced-motion` — depend
on order, so keep it fixed:

```ts
// 1. faces first: a @font-face declared after the tokens still wins, but a family fallback that
//    resolves before the face loads paints the wrong metrics for one frame
import '@patricktabar/redrick-fonts/figtree.css';
import '@patricktabar/redrick-fonts/geist-mono.css';

// 2. the scale, then the colours: tokens.css carries type, space, radii and the defaults
import '@patricktabar/redrick-tokens/tokens.css';
//    one theme file when the product has one look, themes/index.css when it offers a switcher
import '@patricktabar/redrick-tokens/themes/ember-light.css';

// 3. the families you install
import '@patricktabar/redrick-react/styles.css';
import '@patricktabar/redrick-react-charts/styles.css';
import '@patricktabar/redrick-data-table/styles.css';
```

`styles.css` is the single bundle; every family also ships its own sheet at
`@patricktabar/redrick-react/<family>/styles.css` if you would rather pay only for what renders.

`themes/index.css` imports all twenty-six variants in one line if you offer a switcher; importing one theme
file is what a product without a switcher should do.

## The theme attribute

Themes are scoped to an element, not to the whole document, so a preview pane can carry a different theme
from the page around it. For an app, that element is `<html>`:

```ts
document.documentElement.dataset.rdkTheme = 'redrick-light';
document.documentElement.dataset.rdkDensity = 'compact';   // optional: comfort is the default
```

The theme file carries the scheme itself (`color-scheme: dark` inside `redrick-dark.css`), so there is no
second attribute to keep in sync. `data-rdk-scheme` exists for a theme you write yourself and for the code
editor, which watches it to repaint its syntax palette.

Set `data-rdk-theme` **before first paint**, or the page renders with the fallback ramp and then jumps. On a
server render that is an attribute in the markup; in a client-only app it is the first line of your entry
script, ahead of `createRoot`. A dark-mode preference is the same problem, so read the cookie or
`prefers-color-scheme` on the server and write both attributes server-side.

## React Server Components

Every family renders (React Aria owns focus, press and collection state), so every module ships
`'use client'`. In a React Server Component tree:

- you **cannot** use a family directly in a server component — put it behind a client boundary;
- you **can** read `@patricktabar/redrick-react/registry` on the server: it is a list of families, pure data;
- passing tokens around is fine; passing props that contain functions (`onPress`) across the boundary is not.

```tsx
// app/projects/page.tsx — server component

export default async function Page() {
  const families = registry.length;
  return (
    <main>
      <h1>{families} families installed</h1>
      <NewProjectButton />          {/* the boundary is yours: one small client file */}
    </main>
  );
}
```

A boundary per interactive atom is usually the right size; a whole page marked `'use client'` throws away
streaming and the server render for no reason.

## Next.js (App Router)

```tsx
// app/layout.tsx

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-rdk-theme="redrick-light">
      <body>{children}</body>
    </html>
  );
}
```

A theme chosen at runtime comes back to the same rule: decide it on the server (cookie) and render the
attribute, rather than setting it in an effect.

## Vite

```ts
// src/main.tsx

document.documentElement.dataset.rdkTheme = 'redrick-light';
createRoot(document.getElementById('root')!).render(<App />);
```

## Remix

Import the stylesheets in `root.tsx` before your own; set the attribute on `<html>` in the root component.
The same `'use client'` rule does not apply (Remix has no RSC), but the first-paint rule does.

## Development tools

The `devtools` subpath of `@patricktabar/redrick-react` carries the console watermark and the inspection window —
there is nothing else to install. Mount the window once in development, at the root:

```tsx
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

<RedrickDevTools shortcut='Ctrl+Shift+D'>
  <App />
</RedrickDevTools>;
```

It prints the watermark and one `console.info` line with the shortcut, and in a production build it renders its
children and nothing else (`force` overrides that for staging and QA). Wrapping the app in `<RedrickDevTools>` is
what prints the banner — an app that skips both it and `RedrickProvider` never shows the watermark. See
**Devtools** for the props, the provider and the DOM review helpers.

## When it looks wrong

| Symptom | Cause |
| --- | --- |
| Everything is grey and 40px tall | `data-rdk-theme` is missing: you are on the fallback ramp |
| Cards look like the page | `tokens.css` loaded after the theme file |
| A theme switcher changes colours but not spacing | density is an attribute (`data-rdk-density`), not a theme |
| Charts ignore the theme | the charts stylesheet is missing, or the chart tokens were overridden by hand |
| "You're importing a component that needs `useState`" | a family imported from a server component: move it behind `'use client'` |
| Fonts are the browser default | the `redrick-fonts` stylesheets are not imported before `tokens.css` |
| Your stylesheet removes a DS state — a focus ring, a border, a hover | unlayered CSS beats every cascade layer, whatever the specificity: see *Before you report a bug* in **DOM contract** |
| A part is the wrong width, or its line stops short | the parent shrink-wraps it — a `flex`/`justify-between` row, not the family: same section |

## A global focus outline, and a compound control

An app usually carries one global `:focus-visible` outline so that native markup — an `<a>`, a stray `<input>` — is never
focusable and invisible. Redrick cannot ask you to drop it, and you cannot exclude Redrick by class name: `:not(.rdk-*)` is
forbidden here, and a `:not()` listing our classes breaks on the first rename.

The system marks the parts instead. Every part that takes part in a focus ring carries `data-rdk-focus`:

- `data-rdk-focus="container"` — the part draws the ring on behalf of everything inside it: a field group, a combobox group,
  the tags-input frame, the pin frame, the token-field shell.
- `data-rdk-focus="control"` — the part owns a ring of its own: every single control we ship (a button, a link, a checkbox,
  a radio, a switch, a slider, a tab, a menu item, a tree or list-box option, a segmented option, a row that takes focus, a
  date, number, time or search field with no group), and the inner part of a compound control (the field control, the
  combobox input and toggle, the tags entry, the pin input).

So the exclusion is one selector, and it never mentions a class:

```css
:where(:focus-visible):not([data-rdk-focus]) {
  outline: 2px solid var(--rdk-color-focus-ring);
  outline-offset: 2px;
}
```

When both parts of a compound are focused — which is what happens on every click, since the browser matches the inner input
tightly and the wrapper is what the user sees — **the container wins**. The rule ships with the library
(`redrick-react/styles.css` imports `styles/focus-ownership.css`), so a control inside a container stops painting its own
outline; you do not need to know which element the family focused, and you should not write a second rule for it.

Every part now carries the marker, single controls included — a button, a link, a checkbox, a switch, a slider, a tab, a
menu item, a segmented option, a bare date or search field — so `:where(:focus-visible):not([data-rdk-focus])` is the
complete answer: it outlines exactly the app's own markup, there is no Redrick-scoped selector left to write, and no family
list to keep in step. A new family is held to it by `focus-marker-coverage.test.ts`, which derives the list from the
stylesheets rather than trusting this page.

