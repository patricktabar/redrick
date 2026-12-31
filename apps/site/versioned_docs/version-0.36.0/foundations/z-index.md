---
title: Z-index
---

# Z-index

Stacking is named by role, not by number. Components never invent a z-index; a new surface takes the next unused role and the scale is re-cut if it runs out.

| Token | Value | Who sits here |
| --- | --- | --- |
| `--rdk-z-index-raised` | 10 | raised |
| `--rdk-z-index-sticky` | 100 | sticky |
| `--rdk-z-index-dropdown` | 1000 | dropdown |
| `--rdk-z-index-overlay` | 1100 | overlay |
| `--rdk-z-index-modal` | 1200 | modal |
| `--rdk-z-index-popover` | 1300 | popover |
| `--rdk-z-index-tooltip` | 1400 | tooltip |
| `--rdk-z-index-toast` | 1500 | toast |

Only overlays create a new stacking context. A card that needs to sit above a sibling is a layout bug, not a z-index request.
