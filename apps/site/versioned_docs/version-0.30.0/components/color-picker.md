---
title: ColorPicker
---

# ColorPicker

A colour picker that speaks the system's language: it writes the format you asked for, reads four, carries
alpha when you say so, and accepts swatches that know which token they are.

`@patricktabar/redrick-react/color-picker`

<Canvas name="Playground" family="color-picker" />

## What it decides for you

Three things a generic picker leaves open, and this one answers:

| Question | Answer | Why |
| --- | --- | --- |
| What formats can the value be in? | Four: `hex`, `rgb`, `hsl`, `oklch` | The palettes are OKLCH; the generator emits hex. Both have to be first class. |
| Is a translucent colour allowed? | Yes, behind `alpha` | A consumer storing a colour in their own CSS needs it. A token needs it only if the token model grows one. |
| What is this colour, in the system? | A token, or explicitly not one | The one question no generic picker can answer, and the reason this component exists. |

## Anatomy

| Part | RAC export | Responsibility |
| --- | --- | --- |
| `Root` | `ColorPicker` | the value, the open state, the format and the swatch list |
| `Label` | `Label` | names the control and points at the input |
| `Trigger` | `Button` | opens the popover; carries the current swatch and `aria-expanded` |
| `Popover` | `Popover` | the anchored surface, named by the trigger |
| `Area` | `ColorArea` | the square saturation/brightness surface |
| `Slider` / `SliderTrack` | `ColorSlider` / `SliderTrack` | one channel — hue, or alpha |
| `Thumb` | `ColorThumb` | the draggable handle |
| `Group` | — | one spacing step between the colour, the numbers and the swatches |
| `Field` / `FieldInput` | — | the typed value in the chosen format, and the format control |
| `Readouts` / `Value` / `Contrast` | — | what the colour is, and what it costs on the canvas |
| `Swatch` / `SwatchPicker` / `SwatchPickerItem` | `ColorSwatch*` | one swatch, a strip of them, one choice |

`Popover` renders the alpha track (when `alpha`) and the swatch strip for you; everything else is yours to
place.

## The field writes one format and reads four

```tsx
<ColorPicker.Root
  defaultValue={parseColor('#ba4546')}
  format='oklch'
  formats={['hex', 'rgb', 'hsl', 'oklch']}
>
```

`format` is what the field writes. `formats` is what the user may switch between; one entry renders no
control. Whatever is typed is parsed: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()` and `rgba()` in both
the comma and the space-and-slash syntax, `hsl()`, `oklch()`. What cannot be parsed is refused — the input
takes `aria-invalid`, the colour does not move, and blurring throws the draft away.

React Aria's own `ColorField` cannot do this: with no `channel` it is hex-only, and `channel` selects a
channel of a colour space, not a format. Its parser reads hex and `rgb()` only, which is why `hsl()` and
`oklch()` are converted before the colour object is built.

## Choosing the format control

`formatControl` picks between two arrangements of the same control:

| `formatControl` | Layout | Costs | Use when |
| --- | --- | --- | --- |
| `'select'` (default) | input + compact select on one row | one click to see the four options | the panel is dense and space is the constraint |
| `'switch'` | four equal cells, full width, above the field | a row of height | discovering that a colour *can* be expressed in OKLCH is part of the job |

<Canvas name="FormatsSwitch" family="color-picker" />

## Alpha, and what it does to the readout

`alpha` turns the channel on: the field writes `rgb(186 69 70 / 0.55)` or `#ba45468c`, and the popover
grows a track over a checkerboard. The contrast readout then **composites** the colour onto `bg-canvas`
before measuring and says `· composited` — a translucent colour has no ratio of its own, only the one it
takes on where it lands.

<Canvas name="WithAlpha" family="color-picker" />

## Swatches that know what they are

```ts
type TokenSwatch = {
  value: string;   // any CSS colour
  token?: string;  // 'color.accent.9'
  ramp?: string;   // 'accent' — swatches sharing one are grouped
  step?: number;   // 9 — the label, when none is given
  label?: string;  // overrides step
};
```

Swatches are grouped by `ramp`, in insertion order. The block carries an **eyebrow**: the ramp's name when
there is exactly one, `swatchesLabel` when the swatches are unnamed, and nothing when two named ramps
already name themselves.

Under the strip, one line answers the question:

- `color.accent.9` — the value is that token;
- `not a token — free value` — it is not, and the panel is honest about it;
- `· +12` — how many swatches `maxSwatches` kept out of the strip.

A translucent colour never counts as a token, whatever its hex: what you see is the composite.

<Canvas name="FreeValue" family="color-picker" />

## Capping the strip

`maxSwatches` is the knob for "how many of these do we show". Ten steps plus a neutral ladder is a colour
chart; six is a choice. The rest are counted, never silently cut.

<Canvas name="SwatchCap" family="color-picker" />

## The two readouts

`Value` prints the colour in the language the field is *not* using — OKLCH when the field writes hex, hex
when it writes OKLCH — so the two lines never say the same thing twice. `Contrast` prints the ratio against
`--rdk-color-bg-canvas` with its WCAG verdict, computed here from relative luminance: no colour library.

<Canvas name="Oklch" family="color-picker" />

Put both in `Readouts`: an `oklch()` string and a verdict do not fit side by side in a 248px panel.

## Tokens

| Variable | Today |
| --- | --- |
| `--rdk-color-selection` | ring and hairline on the active point; aliases `color.fg.default` |
| `--rdk-color-focus-ring` | keyboard focus, which selection no longer borrows |
| `--rdk-radius-surface`, `--rdk-space-300` | the panel's own radius and inset; the area is concentric with them |
| `--rdk-color-bg-canvas` | the surface the contrast readout measures against |

## Accessibility

- The area, both sliders and the field are keyboard operable; arrows adjust one step, Shift+arrow a larger one.
- The trigger publishes `aria-expanded`; the popover is `aria-labelledby` the trigger. Escape and an outside
  press close it and return focus.
- Selection is a **shape** as well as a colour — a ring plus an inner hairline on the thumbs, and a drawn
  tick on the chosen swatch — because in graphite `focus.ring` and `fg.default` are the same hex.
- The format control is a `select` or a `group` of pressed buttons, both named by `formatLabel`, so neither
  is announced as an anonymous box.

## Do / Don't

## In the Studio

The seven seeds — Neutral, Accent, Support, Success, Warning, Danger, Info — are this picker with
`format='hex'` and no swatches: the value is the thing being named, the ramp it derives is in the preview.

```tsx
<ColorPicker.Root value={seed} onChange={(next) => onChange(next.toString('hex').toLowerCase())}>
  <ColorPicker.Trigger>
    <ColorPicker.Swatch />
    <span>{seed.toUpperCase()}</span>
  </ColorPicker.Trigger>
  <ColorPicker.Popover>…</ColorPicker.Popover>
</ColorPicker.Root>
```

| Do | Don't |
| --- | --- |
| Pass swatches from `bandMap` so labels match the step table | Hand-write step names that drift from the generator |
| Cap the strip with `maxSwatches` | Show twelve steps and let the panel grow to a chart |
| Read the composited contrast when alpha is on | Quote a ratio from raw channels |
| Keep the token line | Ship a strip of squares with no answer under it |

## Not yet

- **`lab()`, `lch()`, `color(display-p3 …)`** are not parsed. They are the next formats, not a gap in this design.
- **Alpha in the token model.** The readout composites; `emit.ts` still emits opaque hex, so a translucent
  value is a consumer value, not a theme token.
- **A seed picker for the Studio.** The Studio uses this picker for its seven seeds (`value` accepts a hex
  string, so a store holding hex does not parse anything). What the generator moves is the twelve derived
  steps, never the seed — so a free colour there is the right control, not a leak.
