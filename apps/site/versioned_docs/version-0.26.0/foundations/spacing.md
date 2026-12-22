---
title: Spacing & Radius
---

# Spacing & Radius

One 4px-based space scale and one radius scale, both multiplied by density variables so a whole surface can tighten without touching a single component rule.

## Space

| Token | Definition |
| --- | --- |
| `--rdk-space-0` | `calc(0px * var(--rdk-scale-space))` |
| `--rdk-space-25` | `calc(1px * var(--rdk-scale-space))` |
| `--rdk-space-50` | `calc(2px * var(--rdk-scale-space))` |
| `--rdk-space-100` | `calc(4px * var(--rdk-scale-space))` |
| `--rdk-space-150` | `calc(6px * var(--rdk-scale-space))` |
| `--rdk-space-200` | `calc(8px * var(--rdk-scale-space))` |
| `--rdk-space-300` | `calc(12px * var(--rdk-scale-space))` |
| `--rdk-space-400` | `calc(16px * var(--rdk-scale-space))` |
| `--rdk-space-600` | `calc(24px * var(--rdk-scale-space))` |
| `--rdk-space-800` | `calc(32px * var(--rdk-scale-space))` |
| `--rdk-space-1200` | `calc(48px * var(--rdk-scale-space))` |
| `--rdk-space-1600` | `calc(64px * var(--rdk-scale-space))` |
| `--rdk-space-control-height-sm` | `calc(28px * var(--rdk-scale-space))` |
| `--rdk-space-control-height-lg` | `calc(40px * var(--rdk-scale-space))` |
| `--rdk-space-control-x` | `var(--rdk-space-300)` |
| `--rdk-space-control-y` | `var(--rdk-space-200)` |
| `--rdk-space-field-gap` | `var(--rdk-space-150)` |
| `--rdk-space-section` | `var(--rdk-space-600)` |
| `--rdk-space-control-height` | `var(--rdk-space-800)` |

## Radius

| Token | Definition | Use |
| --- | --- | --- |
| `--rdk-radius-none` | `calc(0px * var(--rdk-scale-radius))` | as named |
| `--rdk-radius-sm` | `calc(4px * var(--rdk-scale-radius))` | as named |
| `--rdk-radius-md` | `calc(8px * var(--rdk-scale-radius))` | as named |
| `--rdk-radius-lg` | `calc(12px * var(--rdk-scale-radius))` | as named |
| `--rdk-radius-full` | `calc(9999px * var(--rdk-scale-radius))` | as named |
| `--rdk-radius-control` | `var(--rdk-radius-md)` | any interactive control |
| `--rdk-radius-surface` | `var(--rdk-radius-lg)` | cards, popovers, dialogs |
| `--rdk-radius-pill` | `var(--rdk-radius-full)` | tags, switches, progress tracks |

## Density

| Token | Default | Tight UI |
| --- | --- | --- |
| `--rdk-scale-space` | 1 | 0.875 |
| `--rdk-scale-radius` | 1 | 0.75 |
| `--rdk-scale-font` | 1 | 1 |

Setting `data-rdk-density="compact"` on a container re-points these three variables; every component follows because it multiplies by them.
