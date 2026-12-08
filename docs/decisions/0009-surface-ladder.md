# 0009 — Four background roles, resolved per scheme

- **Status:** refined by [0011](0011-five-surface-roles.md) — the roles stand, the step mapping and the tint are
  recorded there
- **Date:** 2026-11-29

## Context

`--rdk-color-bg-canvas` and `--rdk-color-bg-surface` held the same value in light, so cards sat
invisibly on the page and every dialog, menu and sheet differed from a card only by a shadow. With one
background to place content on, hierarchy had to come from borders — which is why screens read flat.

## Decision

Four background roles, resolved per variant at build time because a ramp ascends *away from the page*
in both schemes:

| role      | light     | dark      | used by                                   |
| --------- | --------- | --------- | ----------------------------------------- |
| `canvas`  | neutral 2 | neutral 1 | the page                                  |
| `surface` | neutral 1 | neutral 2 | cards, tables, toolbars, fields           |
| `raised`  | neutral 1 | neutral 3 | dialogs, sheets, popovers, menus, toasts  |
| `sunken`  | neutral 3 | neutral 1 | table headers, wells, rails, inset panels |

Dark has no step below the canvas, so a sunken area there is the canvas plus its border.

## Rejected alternatives

- **Alpha overlays over the canvas** (white 60% for cards). Every nested surface then composites
  unpredictably over an image or a coloured section, and the contrast pairs stop being provable from
  the token values alone.
- **Tying surface to elevation shadow only.** Shadows carry no information on dark schemes and cannot
  be read at 200% zoom.
- **A five-step Material-style ladder (`lowest…highest`).** The product has four levels of real
  hierarchy; two more roles would be unused names in every preset.

## Consequences

- Every preset emits four background values per scheme instead of two — a visible change on every
  screen, which is the point.
- The ladder lives in the preset build, so a new preset cannot ship a half-finished one.
- Additive: existing names are unchanged; overlays move to the new `bg-raised`.
