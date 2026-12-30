---
title: ScrollArea
---

# ScrollArea

## ScrollArea

## Purpose

A scroll container whose scrollbar is sized and coloured by tokens instead of the platform default. It keeps native scrolling — wheel, touch, keyboard and find-in-page all still work.

## Anatomy

| Part         | RAC export | Responsibility                               |
| ------------ | ---------- | -------------------------------------------- |
| `ScrollArea` | `—`        | the clipping box; `maxHeight`, `orientation` |
| `__viewport` | `—`        | the element that actually scrolls            |

## Usage

```tsx

<ScrollArea maxHeight='320px'>
  <Rows />
</ScrollArea>;
```

<Canvas name="Playground" family="scroll-area" />

## Horizontal

<Canvas name="Horizontal" family="scroll-area" />

## The bar appears on hover

The thumb is transparent until the pointer or the keyboard is in the area — `:hover`, `:focus` and `:focus-within`
put the tinted colour back. The gutter keeps its width (only the colour changes), so nothing reflows when the bar
appears. `scrollbar-width: thin` and `scrollbar-color` carry the reveal in Firefox and Chromium; the
`::-webkit-scrollbar` rules are Safari's path, which has no `scrollbar-color`.

`variant='overlay'` hands the bar to OverlayScrollbars: it sits over the content and fades on leave
(`autoHide: 'leave'`, 400 ms), for panels and sidebars where a gutter would eat the width.

## Tokens

| Variable                    | Default                 |
| --------------------------- | ----------------------- |
| `--rdk-scrollbar-size`      | 8px × --rdk-scale-space |
| `--rdk-color-border-strong` | thumb colour            |

## Accessibility

- Native scrolling is preserved, so keyboard paging and browser find work as expected.
- `overscroll-behavior: contain` stops scroll chaining into the page.
- Give the region a `tabIndex` if it holds no focusable content; otherwise the browser cannot scroll it by keyboard.

## Composition recipes

**Long list in a card**

````tsx
<ScrollArea maxHeight="240px"><Rows /></ScrollArea>```

**Horizontal carousel**

```tsx
<ScrollArea orientation="horizontal"><Cards /></ScrollArea>```

**Command output**

```tsx
<ScrollArea maxHeight="200px" tabIndex={0}><Pre /></ScrollArea>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Set a max height | Let the page scroll for a single panel |
| Keep it keyboard reachable | Rely on the mouse wheel only |
| Use it inside overlays | Nest two vertical scroll areas |

## Related

Components/Table · guides/layout
````
