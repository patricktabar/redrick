---
title: DOM contract
---

## The class, and the attribute that says what the class is

Every part of a component carries its class and a marker that names it:

```html
<button class="rdk-button rdk-button--solid rdk-button--md" data-rdk-part="button">
  <span class="rdk-button__content" data-rdk-part="button__content">
    <span class="rdk-button__label" data-rdk-part="button__label">Save</span>
  </span>
</button>
```

A class list is a styling contract: `rdk-button--solid` and `rdk-button--md` are states, and they are the same shape as
the part names they sit next to. `data-rdk-part` is the identity. It says which family and which part, in one value, so a
designer, a QA pass or a test can answer "what is this element?" without knowing the naming convention — and so a
selector does not have to hedge against a modifier list that grows with every prop.

The value keeps the family: `card__header`, not `header`. Toasts, popovers and tooltips are portal'd to `<body>`, and a
part that carries only its own name loses its family the moment it is out of the tree.

## Why `data-rdk-part` and not `data-part`

`data-part` is already taken: `lib/caret.tsx` writes `data-part='fill' | 'stroke'` for the arrow silhouettes, and the
popover and tooltip stylesheets select on it. One attribute with two universes of values would make `[data-part]` count
arrows as components.

## In the browser

`@patricktabar/redrick-react/devtools` ships the two functions that make the attribute useful:

```ts
import { highlightParts, outlineCustom } from '@patricktabar/redrick-react/devtools';

const stopHighlight = highlightParts();  // a box and a badge on every marked part
const stopOutline = outlineCustom();     // everything inside a part that is not one

stopHighlight();
stopOutline();
```

`outlineCustom` is the review tool: it draws the elements a product added inside our tree — an unnamed wrapper, a
hand-rolled separator, an icon box — and lists them in the console. Both return a cleanup function and add nothing to
the page but one overlay.

### The devtools window

`<RedrickDevTools/>` is the shell around them: a glass launcher disc in the corner that opens a floating panel —
`FloatingPanel` on glass, an identity tile, segmented tabs (`Tokens | States | Box | A11y`) and an overlay
`ScrollArea` for the pane. Mount it once in development:

```tsx
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

<RedrickDevTools shortcut='Ctrl+Alt+Shift+D' />;
```

It renders its children untouched, and in a production build it returns only them unless you pass `force` — for
staging, QA and the docs. On mount it writes one `console.info` line with the chord that toggles it (`Ctrl+Alt+Shift+D`
by default; `shortcut` overrides it). Its own subtree carries `data-rdk-devtools-root`, so `highlightParts` and
`outlineCustom` leave it alone.

## Before you report a bug

Most "the DS is broken" reports are one of three things, and all three are visible from outside the library — no source
access needed.

### Is your own CSS winning?

Every family stylesheet lives inside `@layer rdk.components`. **Unlayered CSS beats every layer regardless of
specificity**, so a product rule does not compete with ours — it replaces them:

```css
.my-input { border: 0; outline: none }
```

No amount of `:focus-visible` in our sheet brings that ring back. That is how a rule that "only set a width" can remove a
focus indicator, and it is the most common cause of a state that looks unthemed.

Do not target `rdk-*` classes, and do not use `data-rdk-part` as a styling hook — it exists to answer *what is this
element?*, not to give you a selector. Two sanctioned routes, in order:

1. **Set a token.** The `--rdk-*` variables are the public surface: `--rdk-color-*`, `--rdk-space-*`, `--rdk-radius-*`,
   `--rdk-font-*`, `--rdk-tone-*`. A product that wants a different control height or radius sets the token and every
   family follows.
2. **Put the rule in `@layer rdk.overrides`.** The layer is declared and deliberately empty (`layers.css`), and it sits
   after `rdk.components` — so it wins without leaving the cascade that keeps themes, density and schemes working.

### Is a wrapper changing the shape?

Look at the parent before concluding a part is broken. Two shapes account for most of it:

- **A flex or grid parent that shrink-wraps the part.** A tab bar whose horizon stops at the tab group, a card that is
  narrower than its region, a control that will not fill its cell: the part is sized by its container, so a `flex …
  justify-between` row makes it fit its content. The family is doing what it was told; the box around it is the bug.
- **An `overflow` container or a stacking context between the part and the page.** Overlays render in place —
  popovers, tooltips, menus are positioned inside the nearest positioned ancestor — so a table cell with `overflow:
  auto` clips them and a later sibling paints over them. Nothing in the sheet lifts an overlay out of that; an editor
  inside a scroll container is a composition decision, not a styling one.

### Did you count, or did you confirm?

*Is the part marked?* and *how many rings does the family draw?* are different questions, and the first one answers
"yes" in cases where the second is the actual defect. When the report is about a **count** — rings, markers, warnings,
duplicated labels — enumerate every emission site, in the artifact the consumer installed:

```bash
npm pack @patricktabar/redrick-react@<version>
grep -n "box-shadow" package/dist/components/text-field/text-field.css
```

Name the version and the file in the report. A green check that does not say what it enumerated is a claim wearing a
check's clothes.

## Coverage

Every family is marked. `part()` in `lib/part.ts` writes the class and the marker together, and a test renders each family
and fails on any `rdk-` class that is neither a modifier nor marked, or on a marker that names a token the element does not
carry.

Marked and exercised are different claims, and the difference is worth knowing when you trust the overlay:

- parts that only exist inside a **closed overlay** (a colour picker's wheel, a date range's presets, a toast's title) are
  marked but not reached by that test — the ones that matter have a second test that opens the overlay first;
- parts that need a **different viewport or interaction** (a sidebar's sheet variant, a flyout) are marked only.

If you are debugging one of those, `outlineCustom()` is the more useful half: it draws what is inside a part but is not one.
