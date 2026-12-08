<!-- REDRICK-AGENTS-GENERATED: refresh with `npx @patricktabar/redrick-agents init --force` -->
---
version: "DESIGN.md 1.0"
name: Redrick
description: >-
  A technical design system with a quiet canvas, one accent, and a five-tone semantic palette. Serif is for
  display and headlines, sans for body, controls and metrics, mono for identifiers and code. Controls are
  rectangular with a single control radius; pills are a deliberate mode, not the default. Density is a scale
  multiplier over space, so the same component fits a table and a settings page.

colors:
  canvas: "#f5edea"
  surface: "#fff4f1"
  surface-subtle: "#fff4f1"
  surface-sunken: "#ede5e3"
  surface-hover: "#ede5e3"
  ink: "#13100f"
  ink-muted: "#5a5453"
  ink-subtle: "#67615f"
  hairline: "#d6d0ce"
  hairline-strong: "#78706e"
  accent: "#c33a3f"
  accent-ink: "#8e3334"
  on-accent: "#fffffe"
  danger: "#c13c40"
  danger-ink: "#8d3435"
  success: "#2a873b"
  warning: "#c06f00"
  focus-ring: "#e44349"
  tooltip-surface: "#13100f"
  tooltip-ink: "#fffffe"
  glass: "color-mix(in oklab, var(--rdk-color-neutral-1) 46%, transparent)"
  glass-border: "color-mix(in oklab, var(--rdk-color-neutral-7) 45%, transparent)"
  card-face: "#1b1b1f"
  card-ink: "#f7f7f8"

typography:
  display-lg:
    fontFamily: Source Serif 4
    fontSize: 57px
    fontWeight: 600
    lineHeight: 64px
    letterSpacing: -0.004em
  display-md:
    fontFamily: Source Serif 4
    fontSize: 45px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.006em
  display-sm:
    fontFamily: Source Serif 4
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: 0
  headline-lg:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: 0
  headline-md:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: 0
  headline-sm:
    fontFamily: Source Serif 4
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0
  title-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0.009em
  title-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.007em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.031em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.018em
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.018em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.007em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.042em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.046em
  code:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0
  metric:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0

rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
  control: 8px
  surface: 12px
  pill: 9999px

spacing:
  xxs: 4px
  xs: 6px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 48px

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.control}"
    height: "32px"
    padding: "{spacing.md} {spacing.lg}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline-strong}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.control}"
    height: "32px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.control}"
    height: "32px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.control}"
    height: "32px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline-strong}"
    placeholderColor: "{colors.ink-subtle}"
    typography: "{typography.body-md}"
    rounded: "{rounded.control}"
    height: "32px"
    padding: "0 {spacing.md}"
  field-small:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline-strong}"
    typography: "{typography.body-md}"
    rounded: "{rounded.control}"
    height: "28px"
  surface:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    shadow: "elevation.surface"
  overlay:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    shadow: "elevation.overlay"
  badge:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "2px {spacing.xs}"
  bubble:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm} {spacing.md}"
  tooltip:
    backgroundColor: "{colors.tooltip-surface}"
    textColor: "{colors.tooltip-ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
---

# Redrick

This file is generated from the token set by `@patricktabar/redrick-tokens`. Do not edit it by hand: change a
token, rebuild, and this document follows.

The front matter is the contract. A component refers to a colour by name (`{colors.ink}`) so a consumer can
read the recipe without knowing the value, and a tool can resolve it against the palette above.

## How to read it

- **colors** — the semantic layer only: canvas, surface, ink, hairlines, the accent, the four states. The
  12-step ramps are internal and are not meant to be chosen from directly.
- **typography** — role names (`title-md`, `body-sm`, `label-sm`) carry family, size, weight, line height and
  letter spacing together. Do not mix a `size` from one role with the family of another.
- **rounded** — `control` is the radius of every input and button; `lg` is the surface radius; `full` is
  reserved for pills and avatars.
- **spacing** — the same ladder the components use, named by step rather than by pixel.
- **components** — the recipes a screen assembles from. Heights are control heights and already include the
  density multiplier at its default.

## Density

Space is multiplied by `--rdk-scale-space`: 0.875 (compact), 1 (comfortable), 1.125 (spacious). Type and
radii do not scale, because shrinking text to fit more rows trades density for readability.

## Colour mode

Every colour exists in light and dark. The front matter holds the **light** values, because that is the schema
getdesign reads; the dark scheme keeps the same names and changes the values, so a recipe written once works
in both. The emitted variants are in `dist/themes/`: thirteen families, two schemes, twenty-six files.

| Token | Dark value |
| --- | --- |
| `canvas` | #140d0b |
| `surface` | #1d1716 |
| `surface-subtle` | #140d0b |
| `surface-sunken` | #0b0504 |
| `surface-hover` | #282321 |
| `ink` | #ebe7e5 |
| `ink-muted` | #bfb9b7 |
| `ink-subtle` | #a39d9b |
| `hairline` | #393433 |
| `hairline-strong` | #928a88 |
| `accent` | #e25858 |
| `accent-ink` | #ff9a96 |
| `on-accent` | #0b0504 |
| `danger` | #e0595a |
| `danger-ink` | #ff9b96 |
| `success` | #49a355 |
| `warning` | #985700 |
| `focus-ring` | #c1192d |
| `tooltip-surface` | #47413f |
| `tooltip-ink` | #ebe7e5 |
| `glass` | color-mix(in oklab, var(--rdk-color-neutral-1) 46%, transparent) |
| `glass-border` | color-mix(in oklab, var(--rdk-color-neutral-7) 45%, transparent) |
| `card-face` | #1b1b1f |
| `card-ink` | #f7f7f8 |
