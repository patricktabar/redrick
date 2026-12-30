---
title: NavTabs
---

# NavTabs

## Purpose

A route switch that looks like the `Tabs` bar: it renders a `<nav>` of real `<a href>` links, with the
current page marked `aria-current="page"`. The route is the panel — there is no `role="tab"`, no
`aria-controls` and no panel to wire.

Use it when the URL changes. Use `Tabs` when sibling views share one URL and one page.

It is a separate entry point on purpose: `Tabs` is a client module (React Aria owns selection and the
measured indicator), while `NavTabs` has **no `'use client'`, no hooks and no state**, so a Server Component
can import and render it without promoting the page.

## Anatomy

| Part           | Element    | Responsibility                                        |
| -------------- | ---------- | ----------------------------------------------------- |
| `NavTabs.Root` | `<nav>`    | landmark, bar and list; wears `rdk-tabs` classes      |
| `NavTabs.Link` | `<a href>` | one destination; `current` sets `aria-current="page"` |

## Usage

```tsx
import { NavTabs } from '@patricktabar/redrick-react/tabs-nav';

<NavTabs.Root aria-label='Stato'>
  <NavTabs.Link
    href='/jobs'
    current
  >
    Attive
  </NavTabs.Link>
  <NavTabs.Link href='/jobs?stato=storico'>Storicizzate</NavTabs.Link>
</NavTabs.Root>;
```

<Canvas name="Playground" family="tabs-nav" />

## The underline is CSS, not a measurement

The bar wears the same `rdk-tabs__*` classes as `Tabs`, so its horizon, gap and padding stay in step with the
family. The current link draws its own 2px underline from a stylesheet rule on `[aria-current="page"]`
(`box-shadow: inset 0 -2px 0 0 var(--rdk-tabs-indicator)`) — no measured element, no ResizeObserver, no hook.

## Sizes

`size='sm' | 'md' | 'lg'` follows the same control ladder as `Tabs`, buttons and fields.

<Canvas name="Sizes" family="tabs-nav" />

## Accessibility

- The root is a `<nav>` landmark; give it an `aria-label` when the page has more than one navigation.
- Each tab is a real link with an `href`: Tab moves between links and the browser owns activation. There is no
  roving arrow-key focus, because this is navigation rather than a tablist.
- Mark the current destination with `current` or `aria-current="page"`; the attribute is what paints the underline.
- No `role="tab"` and no `aria-controls` are rendered — the destination route is the panel.

## Tokens

| Variable                    | Default                   |
| --------------------------- | ------------------------- |
| `--rdk-tabs-indicator`      | `--rdk-tone-accent-solid` |
| `--rdk-color-border-subtle` | baseline under the list   |

## Do / Don't

| Do                                              | Don't                                        |
| ----------------------------------------------- | -------------------------------------------- |
| Use `NavTabs` when the tab changes the URL      | Use `Tabs` for separate routes               |
| Keep one `aria-current="page"` on the bar       | Colour the active link without the attribute |
| Give the landmark a name when there are several | Assume the surrounding heading names it      |

## Not yet

- **Overflow menu.** No `moreLabel` / jump menu in the first cut; the list scrolls horizontally like `Tabs`.
- **Router link through `as` / render.** `NavTabs.Link` renders an `<a>`; a framework link adapter is not built.
- **Panels and vertical orientation.** No panel (the route is the panel) and no vertical layout prop.

## Related

Components/Tabs · Components/Link · guides/navigation
