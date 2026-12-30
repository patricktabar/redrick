---
title: ThemeToggle
---

# ThemeToggle

The three-state scheme control: **light → dark → system**, the order every consumer ships and the one users
expect. It owns the cycle and the announcement; the theme itself comes from `useTheme` and the runtime, so this
is the only place the order is written down.

<Canvas name="Playground" family="theme-toggle" />
<!-- controls: Playground -->

## The contract

- **`storageKey` is required.** A multi-tenant app namespaces it (`franco.theme.scheme`); a component that
  picks a global key collides with the next one that does.
- **Both halves are announced**: what it is now and what pressing it does — «Dark. Follow the system». A glyph
  alone says neither.
- **`labels` speaks the product's language.** The defaults are English; pass Italian and the accessible name
  follows. Every key is optional, so a product can rename one state and keep the rest.
- **`icons` replaces a glyph at a time.** The shipped three are one family — sun, crescent, monitor: one 16-unit
  grid, one 1.5px stroke, one set of round joins, drawn at the 14px the control renders. Pass `icons.light` and
  light alone changes; the slot is fixed, so a nested `svg` fills it at the same size and weight.
- It reads the choice through `useTheme`, so it stays in step with `applyTheme` and the pre-paint script
  instead of keeping a second copy of the state.

## Paired with

- `Guides/Accessibility` — the focus ring and the touch floor.
- `@patricktabar/redrick-tokens/runtime` — `applyTheme`, `applyThemeScript`.
- `@patricktabar/redrick-react/theme` — `useTheme`.
