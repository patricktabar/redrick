---
title: DateField
---

# DateField

## DateField

## Purpose

A typed date with editable segments. Use it when the user knows the date and typing is faster; when they need to see a month to decide, use DatePicker.

## Anatomy

| Part                             | RAC export          | Responsibility                                |
| -------------------------------- | ------------------- | --------------------------------------------- |
| `DateField.Root`                 | `DateField`         | value, granularity, validation                |
| `DateField.Label`                | `Label`             | `htmlFor` wiring                              |
| `DateField.Input`                | `DateInput`         | renders one segment per part, in locale order |
| `DateField.Segment`              | `DateSegment`       | a day, month or year you can arrow through    |
| `DateField.Description / .Error` | `Text / FieldError` | help and failure text                         |

## Usage

```tsx
<DateField.Root defaultValue={parseDate('2026-05-12')}>
  <DateField.Label>Due date</DateField.Label>
  <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
</DateField.Root>
```

<Canvas name="Playground" family="date-field" />

## Validation and help

<Canvas name="WithDescription" family="date-field" />

<Canvas name="Invalid" family="date-field" />

## Tokens

| Variable              | Default                        |
| --------------------- | ------------------------------ |
| `--rdk-date__input`   | height, border, radius         |
| `--rdk-date__segment` | segment padding and focus fill |

## Accessibility

- Each segment is a spinbutton; Up/Down change it, Left/Right move between parts.
- The order of segments follows the user's locale, not the order you wrote them.
- `granularity` (day, month, year) controls which segments appear.

## Composition recipes

**Due date**

````tsx
<DateField.Root defaultValue={parseDate('2026-05-12')}>…</DateField.Root>```

**Month only**

```tsx
<DateField.Root granularity="month">…</DateField.Root>```

**With a minimum**

```tsx
<DateField.Root minValue={today(getLocalTimeZone())}>…</DateField.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Let the locale order segments | Hard-code mm/dd/yyyy |
| Constrain with `minValue` | Validate after submit |
| Keep the label visible | Rely on the format to explain the field |

## Related

Components/DatePicker · Components/TimeField · Components/Calendar
````

## Shape and surface

`DateField.Root` takes `shape='rounded' | 'pill'` and `surface='solid' | 'glass'`; the same axes are on
`TimeField` because the two share their stylesheet. Glass uses the existing trio and
`--rdk-blur-surface` with the solid `--rdk-color-bg-surface` fallback; the pill corner rounds the group
and standalone input.

<Canvas name="ShapeAndSurface" family="date-field" />

| Attribute      | Values                       | Where            |
| -------------- | ---------------------------- | ---------------- |
| `data-shape`   | `rounded` (default) · `pill` | `DateField.Root` |
| `data-surface` | `solid` (default) · `glass`  | `DateField.Root` |
