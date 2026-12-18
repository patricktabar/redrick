---
title: Link
---

<!-- controls: Playground -->

# Link

## Purpose

Navigates to another location. It renders a real `<a href>`, so right-click, middle-click, "open in new tab"
and modifier keys all behave as the platform expects — none of which a `Button` gives you.

Use `Button` when the result happens on this page; use `Link` when the browser changes URL.

## Anatomy

| Part     | Element              | Notes                                                           |
| -------- | -------------------- | --------------------------------------------------------------- |
| root     | `<a>`                | `data-emphasis`, `data-tone`, `data-size`, RAC state attributes |
| `__icon` | `<span aria-hidden>` | `startIcon` / `endIcon`                                         |

## Usage

```tsx

<Link href='/billing'>Billing</Link>;
```

<Canvas name="Playground" family="link" />

## Emphasis

`inline` is the default: accent text, underline on hover. The other five mirror `Button` exactly, for the case
where a navigation needs to look like an action (a "New invoice" that opens a route).

<Canvas name="Emphases" family="link" />

## Inline in prose

At 16px inline links need the underline on hover only; a permanent underline fights the reading rhythm.

<Canvas name="InlineInProse" family="link" />

## External links

Always pass `target="_blank"` with `rel="noreferrer noopener"`, and say so in the label or with an icon — a
new tab the user did not expect is a trap.

<Canvas name="External" family="link" />

## Sizes

<Canvas name="Sizes" family="link" />

## States

| State         | Attribute             | Result                                       |
| ------------- | --------------------- | -------------------------------------------- |
| hover         | `data-hovered`        | underline (inline) or `bg-hover` (boxed)     |
| focus-visible | `data-focus-visible`  | 2px ring, 2px offset                         |
| disabled      | `data-disabled`       | 50% opacity, press prevented                 |
| current page  | `aria-current="page"` | add `data-emphasis="surface"` for a nav item |

<Canvas name="Disabled" family="link" />

## Tokens

| Variable                                | Default                       | Notes                         |
| --------------------------------------- | ----------------------------- | ----------------------------- |
| `--rdk-link-fg`                         | `--rdk-t-text`                | tone text step                |
| `--rdk-link-bg` / `--rdk-link-bg-hover` | transparent                   | boxed emphases fill it        |
| `--rdk-link-border`                     | transparent                   | outline emphasis              |
| `--rdk-link-decoration`                 | `underline` / `none` (inline) | —                             |
| `--rdk-link-decoration-offset`          | `0.15em`                      | keeps the rule off descenders |

## Accessibility

- Renders an anchor with a real `href`; keyboard Enter activates it, Space does not (correct for links).
- The accessible name must describe the destination — "Read more" repeated ten times is a defect.
- `isDisabled` sets `aria-disabled` and blocks activation but keeps the element focusable, which is what a11y
  guidance recommends for links that must remain discoverable.
- External links: announce the new tab in the label, not only with an icon.

## Composition recipes

**Navigation item with a current state**

```tsx
<Link href="/billing" aria-current="page" emphasis="surface" tone="neutral">Billing</Link>
<Link href="/reports" tone="neutral">Reports</Link>
```

**Action-shaped link in a toolbar**

```tsx
<Link
  href='/invoices/new'
  emphasis='solid'
  startIcon={<PlusIcon />}
>
  New invoice
</Link>
```

**Inline reference with an external marker**

```tsx
<Link
  href='https://example.com'
  target='_blank'
  rel='noreferrer noopener'
  endIcon={<span aria-hidden>↗</span>}
>
  Design tokens (opens in a new tab)
</Link>
```

## Do / Don't

| Do                                     | Don't                       |
| -------------------------------------- | --------------------------- |
| Use `Link` for navigation              | Put `href` on `Button`      |
| Keep inline links underlined on hover  | Remove the focus ring       |
| Announce external targets in the label | Open a new tab silently     |
| Use `aria-current` for the active page | Colour the active item only |

## Related

Components/Button · Components/Typography · guides/theming
