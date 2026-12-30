---
title: Slider
---

# Slider

## Slider

## Purpose

Picks a value (or a range) along a continuum. For exact numbers use NumberField; for a small set of discrete choices use Radio.

## Anatomy

| Part            | RAC export     | Responsibility                         |
| --------------- | -------------- | -------------------------------------- |
| `Slider.Root`   | `Slider`       | value, range, step, orientation        |
| `Slider.Label`  | `Label`        | visible name; also the accessible name |
| `Slider.Track`  | `SliderTrack`  | the rail                               |
| `Slider.Fill`   | `SliderFill`   | accent fill up to the thumb            |
| `Slider.Thumb`  | `SliderThumb`  | one per value; `index` for ranges      |
| `Slider.Output` | `SliderOutput` | tabular-nums readout                   |

## Usage

```tsx

<Slider.Root
  aria-label='Volume'
  defaultValue={40}
>
  <Slider.Label>Volume</Slider.Label>
  <Slider.Output />
  <Slider.Track>
    <Slider.Fill />
    <Slider.Thumb />
  </Slider.Track>
</Slider.Root>;
```

<Canvas name="Playground" family="slider" />

## Ranges

Pass an array to `defaultValue` and render one thumb per index.

<Canvas name="Range" family="slider" />

## Disabled

<Canvas name="Disabled" family="slider" />

## Tokens

| Variable               | Default                  |
| ---------------------- | ------------------------ |
| `--rdk-slider-track-h` | 4px × --rdk-scale-space  |
| `--rdk-slider-thumb`   | 16px × --rdk-scale-space |
| `--rdk-slider-fill`    | --rdk-tone-accent-solid  |

## Accessibility

- Arrow keys step by `step`, PageUp/PageDown by a larger increment, Home/End jump to the bounds.
- The thumb is the focusable element, not the track.
- Announce the unit: put it in the label, not only in the output.

## Composition recipes

**Volume**

```tsx
<Slider.Root
  aria-label='Volume'
  defaultValue={40}
>
  <Slider.Label>Volume</Slider.Label>
  <Slider.Output />
  <Slider.Track>
    <Slider.Fill />
    <Slider.Thumb />
  </Slider.Track>
</Slider.Root>
```

**Price filter**

```tsx
<Slider.Root
  aria-label='Price'
  maxValue={500}
  step={10}
  defaultValue={[100, 320]}
>
  <Slider.Label>Price</Slider.Label>
  <Slider.Output />
  <Slider.Track>
    <Slider.Fill />
    <Slider.Thumb index={0} />
    <Slider.Thumb index={1} />
  </Slider.Track>
</Slider.Root>
```

**Density**

```tsx
<Slider.Root
  aria-label='Density'
  defaultValue={1}
  step={0.25}
  minValue={0.75}
  maxValue={1.5}
>
  <Slider.Label>Density</Slider.Label>
  <Slider.Track>
    <Slider.Fill />
    <Slider.Thumb />
  </Slider.Track>
</Slider.Root>
```

## Do / Don't

| Do                                  | Don't                       |
| ----------------------------------- | --------------------------- |
| Use a slider for approximate values | Use it for exact amounts    |
| Show the numeric value              | Hide the value in a tooltip |
| Label the unit                      | Rely on the output alone    |

## Related

Components/NumberField · Components/Meter (next) · guides/motion
