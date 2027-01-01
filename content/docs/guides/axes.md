---
title: Axes
---

# Axes

A keyword prop is an **axis**: a small, named set of values that every component that needs that decision shares. The prop writes a `data-*` attribute on the root; the component's CSS maps the attribute to `--rdk-*` tokens. The consumer picks a value — `size='lg'`, `tone='danger'`, `variant='solid'` — never a colour, a pixel or a class.

That is what makes the system predictable: `size` means the same ladder in a Button, a Select and an Avatar; `tone` means the same six colour families everywhere; `variant` always chooses *which tokens paint the surface*, not a new palette.

## The axes at a glance

| Axis | Prop | Values | Changes |
| --- | --- | --- | --- |
| Size | `size` | `xs · sm · md · lg · xl` (per family) | box and type from the component's ladder |
| Tone | `tone` | `neutral · accent · info · success · warning · danger` | the colour family (five tone tokens) |
| Variant | `variant` | `subtle · solid · gradient` (plus `outline · ghost` where a family has them) | which tone tokens fill the surface and ink |
| Shape | `shape` | `rounded · pill · circle` (where a family has corners) | radius token |
| Presence | `presence` | `online · away · busy · offline` (Avatar) | an overlay dot and its word |
| State | `isDisabled`, `isInvalid`, `data-state` | `loading · loaded · error`, `open · closed`, `selected` | behaviour and state styling — not an aesthetic choice |
| Density | `data-rdk-density` on a subtree | `compact · comfortable · spacious` | `--rdk-scale-space` for everything inside |
| Surface | `surface` | `solid · glass` | the material over content |

## Size is a role, not a number

Each family owns its ladder because its job sets the steps:

- **Controls** (Button, TextField, Select): `sm 24 · md 28 · lg 32 · xl 40 · 2xl 48` from the control ladder.
- **Avatar**: `xs 20 · sm 24 · md 32 · lg 40 · xl 48` — a person in a table row and a profile header need different boxes.
- **Type** (`Typography`) is its own scale; it is not a control size.

If a whole surface should get roomier, change **density**, not every `size` in it: density moves controls, gaps and paddings together, while one control raised a step beside its neighbours is the misalignment the ladder exists to prevent.

## Tone is a colour family, not a meaning

Every tone resolves to the same five values:

| Token | Used for |
| --- | --- |
| `--rdk-tone-<tone>-solid` | the filled surface |
| `--rdk-tone-<tone>-on-solid` | ink on the filled surface |
| `--rdk-tone-<tone>-subtle` | the wash |
| `--rdk-tone-<tone>-text` | ink on the wash |
| `--rdk-tone-<tone>-border` | the edge |

The pairs are contrast-checked in both schemes (`theme-pairs`), so `variant` can switch without re-checking. `tone` is a colour decision: `danger` on an avatar says "this person is red", not "this person failed" — for status, put a `Status` or `Badge` next to the thing. `neutral` is the default everywhere; reach for a tone when the element really belongs to a family (identity, feedback, state).

## Variant chooses the tokens; it does not add a colour

- `subtle` (default on Avatar and many surfaces): `-subtle` fill + `-text` ink + `-border` ring — quiet, for lists.
- `solid`: `-solid` fill + `-on-solid` ink — the loud one, for the single subject or the primary action.
- `gradient`: `-solid` into the page ink, still `-on-solid` ink — depth without a second colour.
- `outline` / `ghost`: used by controls that have a border or no fill; same tone tokens, different coverage.

A family exposes only the variants that make sense for its shape. If a component has no `variant` prop, it has no such decision — it is not hiding a default.

## Shape travels to controls, never to data

`shape` sets a radius token (`--rdk-radius-lg` for `rounded`, `--rdk-radius-pill` for `pill`, the pill for `circle`). A container can pass its shape to the controls inside it (Toolbar → buttons, SegmentedControl → items), but it stops at data (chips, calendar cells, tabs panels). See `guides/shape-and-surface` for the full rule.

## State is published, not passed as a style

`data-state` (and `data-*` booleans such as `data-has-presence`) is how a component tells CSS and tests what phase it is in. Do not style `[data-state='error']` from the outside — use the component's props (`isInvalid`, `isDisabled`, `isSelected`); the data attribute is the contract the component already honours.

## Reading a component's axes

Each component's docs list the axes it exposes, and the vocabulary arrays are exported for Storybook argTypes and MCP:

```ts
import { AVATAR_SIZES, AVATAR_TONES, AVATAR_VARIANTS } from '@patricktabar/redrick-react/avatar';
```

The same names appear in three places, always in sync: the `*_SIZES` / `*_TONES` / `*_VARIANTS` export, the `data-*` attribute in the DOM, and the token rule in the stylesheet. When a component does not export a vocabulary, it does not have that axis.

## Combining axes

Axes are orthogonal: a size does not change a tone, a tone does not change a variant, a variant does not change a shape. Compose freely and read the result as one sentence:

```tsx
<Avatar.Root size='lg' tone='accent' variant='gradient' shape='circle'>
  <Avatar.Generated seed='ada@redrick.dev' />
</Avatar.Root>
```

`lg` = the size role; `accent` = the colour family; `gradient` = which accent tokens paint it; `circle` = the corner. If you cannot say the sentence, you are mixing axes that do not belong together.

## What we do not do

- No per-component colour names (`primaryBlue`, `successGreen`); use a tone.
- No pixel props (`width={37}`) for a value that is already on a ladder; use `size` or density.
- No one-off variant in a consumer stylesheet; if the system needs a fourth variant, it is a design decision with tokens, docs and tests.
- No `tone` for status; no `variant` for meaning; no `size` to fix alignment inside a row.
