---
title: Accessibility
---

# Accessibility

Redrick does not implement accessibility — React Aria does. The system's job is to not break it, and to make the correct thing the default.

## What is already handled for you

| Concern                                 | Owner                                   | Proof                          |
| --------------------------------------- | --------------------------------------- | ------------------------------ |
| Roles, names, states                    | React Aria                              | `getByRole(...)` in every test |
| Focus trap and restore                  | React Aria `Modal`                      | dialog and sheet tests         |
| Arrow-key navigation                    | React Aria collections                  | tabs, menu, toolbar, tag-group |
| Live announcements                      | React Aria toast region, `role="alert"` | banner and toast tests         |
| `aria-describedby` for hints and errors | React Aria fields                       | text-field tests               |

## What your code must still do

- **Label everything.** A field without a label, a dialog without a title, a toolbar without a name is an a11y bug we cannot lint for.
- **Keep the reading order honest.** A visual reorder with CSS `order` or `flex-direction: row-reverse` desynchronises focus order — move the markup instead.
- **Give every icon-only control a name.** `aria-label` on the button, not on the `<svg>`.
- **Never rely on colour alone.** Status tags pair tone with a word; meters show the number.
- **Respect reduced motion.** Every one of our transitions is inside `@media (prefers-reduced-motion: reduce)`; if you add a `play`-driven animation in a story, disable it too.

## Testing accessibility

- Unit: roles, accessible names, `aria-*` wiring (what the 167 tests do today).
- Storybook: `@storybook/addon-a11y` runs axe on every story; a violation there is a bug, not a warning to ignore.
- Manual, once per release: keyboard-only pass through the docs site, and one screen-reader pass (VoiceOver or NVDA) on Dialog, Menu and the form family.

## Touch floor

A pointer with no hover and no precision needs a bigger target than a mouse does. Redrick carries the
floor as a token, `--rdk-space-touch-floor` (44 px, the platform convention), and applies it where the
pointer is coarse:

```css
@media (pointer: coarse) {
  :root {
    --rdk-space-control-height: var(--rdk-space-touch-floor);
    --rdk-space-control-height-sm: var(--rdk-space-touch-floor);
  }
}
```

The default and small control heights grow to 44 px; `xs` stays at 24 px, because a dense table row is
its own target and a 44 px row in a table is a different design. A consumer no longer patches this in its
own stylesheet — it is a property of the system, and the mobile stories are where it is checked.

Checkbox and Radio have no control ladder of their own: under the same `(pointer: coarse)` query their root
label takes `min-block-size`/`min-inline-size` of the floor and centres the glyph, while the box/circle
keeps its 14/16/20 px size. On touch a table row or a short radio label therefore grows to 44 px — that is
the floor, not a regression. The tabs overflow trigger (`.rdk-tabs__more`) takes the floor the same way.
