---
title: DateRangePicker
---

# DateRangePicker

## DateRangePicker

## Purpose

Two date fields and a range calendar in one control. Use it for stays, billing periods and report windows; two separate DatePickers force the user to keep the order in their head.

## Anatomy

| Part                                     | RAC export            | Responsibility               |
| ---------------------------------------- | --------------------- | ---------------------------- | ------------------- |
| `DateRangePicker.Root`                   | `DateRangePicker`     | start, end and popover state |
| `DateRangePicker.Label`                  | `Label`               | names both inputs at once    |
| `DateRangePicker.Group`                  | `Group`               | bordered row for both inputs |
| `DateRangePicker.StartInput / .EndInput` | `DateInput slot=start | end`                         | typed start and end |
| `DateRangePicker.Segment`                | `DateSegment`         | one editable part            |
| `DateRangePicker.Button`                 | `Button`              | opens the range calendar     |

## Usage

```tsx

<DateRangePicker.Root>
  <DateRangePicker.Label>Stay</DateRangePicker.Label>
  <DateRangePicker.Group>
    <DateRangePicker.StartInput>{(s) => <DateRangePicker.Segment segment={s} />}</DateRangePicker.StartInput>
    <span className='rdk-daterange__separator'>–</span>
    <DateRangePicker.EndInput>{(s) => <DateRangePicker.Segment segment={s} />}</DateRangePicker.EndInput>
    <DateRangePicker.Button aria-label='Open calendar' />
  </DateRangePicker.Group>
  <DateRangePicker.Popover>
    <RangeCalendar.Root>{/* header, grid */}</RangeCalendar.Root>
  </DateRangePicker.Popover>
</DateRangePicker.Root>;
```

<Canvas name="Playground" family="date-range-picker" />

## Presets

Quick ranges are chips at the top of the popover. The ranges are **passed in**, not computed: "this month"
means a calendar month, "last 7 days" means seven including or excluding today — those are product
decisions, and a primitive that guesses them is a primitive you have to fight.

```tsx
<DateRangePicker.Popover>
  <DateRangePicker.Presets
    presets={[
      { id: 'week', label: 'Last 7 days', start: parseDate('2026-05-04'), end: parseDate('2026-05-10') },
    ]}
  />
  <RangeCalendar.Root>…</RangeCalendar.Root>
</DateRangePicker.Popover>
```

Pressing a chip sets the value through the picker's state and closes the popover; the chip reads
`aria-pressed` while its exact range is the selected one.

<Canvas name="WithPresets" family="date-range-picker" />

## Empty

<Canvas name="Empty" family="date-range-picker" />

## Tokens

| Variable                     | Default                    |
| ---------------------------- | -------------------------- |
| `--rdk-datepicker__group`    | row height for both inputs |
| `--rdk-daterange__separator` | en dash colour             |

## Accessibility

- The group contains two labelled date inputs; the separator is decorative text, not a focus stop.
- Both inputs accept typing; the calendar only sets the pair together.
- `start` cannot be after `end` — RAC clamps it and fires `onChange` with the corrected range.

## Composition recipes

**Booking stay**

````tsx
<DateRangePicker.Root defaultValue={{ start, end }}>…</DateRangePicker.Root>```

**Billing period**

```tsx
<DateRangePicker.Root granularity="day">…</DateRangePicker.Root>```

**Report window**

```tsx
<DateRangePicker.Root maxValue={today(getLocalTimeZone())}>…</DateRangePicker.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use one control for the pair | Wire two DatePickers together by hand |
| Label the range, not the parts | Label start and end separately inside one control |
| Reuse RangeCalendar | Build a second calendar |

## Related

Components/RangeCalendar · Components/DatePicker · guides/i18n
````
