---
title: ColorPicker
---

# ColorPicker

## ColorPicker

## Purpose

An accessible colour picker: a trigger swatch, an area, channel sliders, a hex field and preset swatches. Every part is optional — most settings screens only need a swatch grid.

## Anatomy

| Part                                           | RAC export                  | Responsibility                                              |
| ---------------------------------------------- | --------------------------- | ----------------------------------------------------------- |
| `ColorPicker.Root`                             | `ColorPicker`               | value, open state and the trigger ref; renders the box RAC does not accept |
| `ColorPicker.Label`                            | `Label`                     | names the control                                           |
| `ColorPicker.Trigger`                          | `Button`                    | the button that opens the popover; holds the current swatch and publishes `aria-expanded` |
| `ColorPicker.Popover`                          | `Popover`                   | anchored surface for the picker parts; named by the trigger |
| `ColorPicker.Area`                             | `ColorArea`                 | 2-D saturation/lightness surface                            |
| `ColorPicker.Slider / .SliderTrack`            | `ColorSlider / SliderTrack` | one channel, usually hue                                    |
| `ColorPicker.Thumb`                            | `ColorThumb`                | the draggable handle                                        |
| `ColorPicker.Field / .FieldInput`              | `ColorField / Input`        | typed hex or channel value                                  |
| `ColorPicker.SwatchPicker / .SwatchPickerItem` | `ColorSwatchPicker / Item`  | preset grid                                                 |

## Usage

```tsx

<ColorPicker.Root defaultValue={parseColor('#4f46e5')}>
  <ColorPicker.Label>Accent</ColorPicker.Label>
  <ColorPicker.Trigger>
    <ColorPicker.Swatch />
    <span>#4F46E5</span>
  </ColorPicker.Trigger>
  <ColorPicker.Popover>
    <ColorPicker.Area
      xChannel='saturation'
      yChannel='lightness'
    >
      <ColorPicker.Thumb />
    </ColorPicker.Area>
    <ColorPicker.Field>
      <ColorPicker.FieldInput />
    </ColorPicker.Field>
    <ColorPicker.SwatchPicker aria-label='Presets'>
      <ColorPicker.SwatchPickerItem color='#4f46e5'>
        <ColorPicker.Swatch />
      </ColorPicker.SwatchPickerItem>
    </ColorPicker.SwatchPicker>
  </ColorPicker.Popover>
</ColorPicker.Root>;
```

<Canvas name="Playground" family="color-picker" />

## Swatches only

A preset grid is the fastest path for brand colours and needs no area, slider or field.

<Canvas name="SwatchesOnly" family="color-picker" />

## Tokens

| Variable              | Default                     |
| --------------------- | --------------------------- |
| `--rdk-color__swatch` | 24px swatch, border, radius |
| `--rdk-color__area`   | 160px picker height         |
| `--rdk-color__thumb`  | 16px handle + ring          |

## Accessibility

- The area and sliders are keyboard operable: arrows adjust by one step, Shift+arrow by a larger one.
- `Trigger` and `Popover` are one pair: the trigger publishes `aria-expanded`, and the popover is named by the trigger (`aria-labelledby`). Escape and an outside press close it and return focus to the trigger.
- RAC 1.22's `ColorSwatchPickerItem` renders the swatch you pass it, so give each item a `ColorPicker.Swatch` child; an item with no children is an empty 0×0 box.
- Always pair the picker with a readable value (hex or token name) — colour alone is not a label.

## Composition recipes

**Brand accent**

````tsx
<ColorPicker.Root defaultValue={parseColor('#4f46e5')}>…</ColorPicker.Root>```

**Preset only**

```tsx
<ColorPicker.SwatchPicker aria-label="Status">
  <ColorPicker.SwatchPickerItem color="#22c55e"><ColorPicker.Swatch /></ColorPicker.SwatchPickerItem>
</ColorPicker.SwatchPicker>```

**With a hex field**

```tsx
<ColorPicker.Field><ColorPicker.FieldInput /></ColorPicker.Field>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Offer presets first | Force free-form colour picking |
| Show the value as text | Rely on the swatch alone |
| Constrain to your palette | Let any colour through and hope it passes contrast |

## Related

Components/Slider · guides/color · guides/presets
````
