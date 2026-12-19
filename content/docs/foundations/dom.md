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

## Coverage

The attribute is being swept across the families in batches. `part()` in `lib/part.ts` writes the class and the marker
together, and a test renders each swept family and fails on any `rdk-` class that is neither a modifier nor marked. A
family that is not swept yet still renders correctly; it simply does not answer the question yet.
