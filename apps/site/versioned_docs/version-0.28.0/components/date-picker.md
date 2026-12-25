---
title: DatePicker
---

# DatePicker

## DatePicker

## Purpose

A date field with a calendar attached: typing stays fast, and the calendar removes the guesswork. It is DateField inside a Popover with a Calendar.

## Anatomy

| Part                          | RAC export                | Responsibility                                |
| ----------------------------- | ------------------------- | --------------------------------------------- |
| `DatePicker.Root`             | `DatePicker`              | value and popover state                       |
| `DatePicker.Label`            | `Label`                   | names the field                               |
| `DatePicker.Group`            | `Group`                   | bordered row holding segments and the trigger |
| `DatePicker.Input / .Segment` | `DateInput / DateSegment` | typed date, one segment per part              |
| `DatePicker.Button`           | `Button`                  | opens the calendar; carries the calendar icon |
| `DatePicker.Popover`          | `Popover`                 | anchored surface containing the Calendar      |

## Usage

```tsx

<DatePicker.Root>
  <DatePicker.Label>Due date</DatePicker.Label>
  <DatePicker.Group>
    <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
    <DatePicker.Button aria-label='Open calendar' />
  </DatePicker.Group>
  <DatePicker.Popover>
    <Calendar.Root>{/* header, grid, cells */}</Calendar.Root>
  </DatePicker.Popover>
</DatePicker.Root>;
```

<Canvas name="Playground" family="date-picker" />

## Empty and disabled

<Canvas name="Empty" family="date-picker" />

<Canvas name="Disabled" family="date-picker" />

## Tokens

| Variable                   | Default                |
| -------------------------- | ---------------------- |
| `--rdk-datepicker__group`  | row height and padding |
| `--rdk-datepicker__button` | 26px trigger           |
| `--rdk-date-picker`        | shared input tokens    |

## Accessibility

- The calendar trigger is labelled by the field, so give it `aria-label` only if it stands alone.
- The popover traps nothing: it closes on Escape and returns focus to the button.
- Typing a full date keeps the calendar closed; that is intentional.

## Composition recipes

**Booking date**

````tsx
<DatePicker.Root><DatePicker.Label>Check-in</DatePicker.Label>…</DatePicker.Root>```

**Date with a minimum**

```tsx
<DatePicker.Root minValue={today(getLocalTimeZone())}>…</DatePicker.Root>```

**Read-only display**

```tsx
<DatePicker.Root isReadOnly …>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Keep both input paths | Force calendar-only picking |
| Label the field, not the icon | Leave the icon unlabelled |
| Reuse Calendar inside | Build a second grid for the popover |

## Related

Components/DateField · Components/Calendar · Components/DateRangePicker
````
