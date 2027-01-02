---
title: TimeField
---

# TimeField

## TimeField

## Purpose

A typed clock time. It shares every part and token with DateField — only the value type differs, so a form can style both identically.

## Anatomy

| Part                             | RAC export          | Responsibility                            |
| -------------------------------- | ------------------- | ----------------------------------------- |
| `TimeField.Root`                 | `TimeField`         | time value, `granularity`, hour cycle     |
| `TimeField.Label`                | `Label`             | `htmlFor` wiring                          |
| `TimeField.Input`                | `DateInput`         | hour, minute and optional second segments |
| `TimeField.Segment`              | `DateSegment`       | one editable part                         |
| `TimeField.Description / .Error` | `Text / FieldError` | help and failure text                     |

## Usage

```tsx
<TimeField.Root defaultValue={parseTime('09:30')}>
  <TimeField.Label>Start time</TimeField.Label>
  <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
</TimeField.Root>
```

<Canvas name="Playground" family="time-field" />

## Seconds

`granularity="second"` adds the seconds segment without new styles.

<Canvas name="WithSeconds" family="time-field" />

## Tokens

| Variable              | Default               |
| --------------------- | --------------------- |
| `--rdk-date__input`   | shared with DateField |
| `--rdk-date__segment` | shared with DateField |

## Accessibility

- The hour cycle comes from the locale (12- or 24-hour); do not fight it with formatting.
- Segments are spinbuttons — Up/Down step by one.
- Use `hourCycle={24}` only when the product genuinely requires it.

## Composition recipes

**Opening hours**

````tsx
<TimeField.Root granularity="minute">…</TimeField.Root>```

**Log timestamp**

```tsx
<TimeField.Root granularity="second">…</TimeField.Root>```

**Form row with a date**

```tsx
<DateField.Root …/><TimeField.Root …/>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Let the locale pick the cycle | Force 12-hour in Europe |
| Share the DateField styles | Invent a second time-input look |
| Keep the unit in the label | Rely on AM/PM alone |

## Related

Components/DateField · Components/DatePicker · guides/i18n
````

## Shape and surface

`TimeField.Root` shares `DateField`'s stylesheet and the same `shape='rounded' | 'pill'` and
`surface='solid' | 'glass'` axes, including the glass trio, `--rdk-blur-surface` and solid-surface
fallback.

<Canvas name="ShapeAndSurface" family="time-field" />
