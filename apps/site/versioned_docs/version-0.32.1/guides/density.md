---
title: Density
---

# Density

Three spacing levels, one attribute, no component API: `data-rdk-density` on `<html>` (or any
subtree) sets `--rdk-scale-space`, and every gap, pad and control height follows from it because they
are all derived from that one token.

| Value         | Controls | Use for                                              |
| ------------- | -------- | ---------------------------------------------------- |
| `compact`     | 28px     | Dense operational screens: tables, logs, admin       |
| `comfortable` | 32px     | Default; nothing has to be set                       |
| `spacious`    | 36px     | Touch, kiosk, presentation views                     |

```html
<link rel="stylesheet" href="@patricktabar/redrick-tokens/tokens.css" />
<link rel="stylesheet" href="@patricktabar/redrick-tokens/density.css" />
<html data-rdk-density="compact">
  ...
</html>
```

## When a control has to be 36

It already can be. 36 is not a control size — the control ladder is `24 / 28 / 32 / 40 / 48` — it is a **density**:
`spacious` multiplies `--rdk-scale-space` so every control lands at 36, together with the gaps and paddings around
it.

```html
<section data-rdk-density="spacious">…a dense editor's row…</section>
```

Three things follow from that, and they are the reason the system does not also offer a 36 in `size`:

- **A row at 36 needs its neighbours at 36.** One control raised to 36 beside a field at 32 does not align, which
  is the complaint that asked for the size in the first place. Density moves them together.
- **The gaps move too.** A 36px control in a row of 32px gaps reads as a mistake; density keeps the rhythm.
- **It is a decision about the surface, not about the control.** A table that is dense and a form that is
  comfortable on the same page is exactly what a subtree attribute expresses, and a per-control size cannot.

If neither 32 nor 40 nor a whole spacious subtree is right, the ladder is being asked for a sixth step, and that is
a decision with a cost — a name, guidance, docs and MCP parity, every baseline. It gets promoted when a second
consumer asks, not for the first.

## What changes and what does not

Only space: control heights, paddings, gaps, icon sizes and the spacing inside overlays. Type sizes
(`--rdk-scale-font`) and radii (`--rdk-scale-radius`) are untouched — shrinking text to fit more rows
buys density with legibility, which is the wrong trade (ADR 0008).

## Why the rules are unlayered

Theme presets emit `--rdk-scale-space` inside `@layer rdk.theme.variant`. A cascade layer beats
specificity but loses to unlayered rules, so `density.css` ships without a layer and therefore wins
even when a preset is applied. Override it with an unlayered rule of your own if you need a fourth
level.

## Where it shows up

The example console has a density switcher beside the theme picker, and the Storybook toolbar has a
density control — every documented component is reviewable at all three levels without leaving the
page.
