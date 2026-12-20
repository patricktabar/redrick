---
title: RangeCalendar
---

# RangeCalendar

## RangeCalendar

## Purpose

A month grid that selects a span of days. It shares every part with Calendar; the root changes and the cell states describe the range.

## Anatomy

| Part                                           | RAC export                                         | Responsibility                      |
| ---------------------------------------------- | -------------------------------------------------- | ----------------------------------- |
| `RangeCalendar.Root`                           | `RangeCalendar`                                    | anchor, end and the resulting range |
| `RangeCalendar.Header / .Heading / .NavButton` | `—`                                                | same as Calendar                    |
| `RangeCalendar.Grid / .HeaderCell / .Cell`     | `CalendarGrid / CalendarHeaderCell / CalendarCell` | same cells, with range states       |

## Usage

```tsx

<RangeCalendar.Root defaultValue={{ start: parseDate('2026-05-10'), end: parseDate('2026-05-14') }}>
  <RangeCalendar.Header>
    <RangeCalendar.NavButton
      direction='previous'
      aria-label='Previous month'
    />
    <RangeCalendar.Heading />
    <RangeCalendar.NavButton
      direction='next'
      aria-label='Next month'
    />
  </RangeCalendar.Header>
  <RangeCalendar.Grid>
    <RangeCalendar.GridHeader>
      {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
    </RangeCalendar.GridHeader>
    <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
  </RangeCalendar.Grid>
</RangeCalendar.Root>;
```

<Canvas name="Playground" family="range-calendar" />

## Range states

| Attribute                                     | Meaning                  |
| --------------------------------------------- | ------------------------ |
| `data-selected`                               | any day inside the range |
| `data-selection-start` / `data-selection-end` | the two anchors          |

## Tokens

| Variable                   | Default               |
| -------------------------- | --------------------- |
| `--rdk-calendar-cell`      | shared day size       |
| `--rdk-tone-accent-subtle` | days inside the range |

## Accessibility

- The range is announced as a date range; the start and end are the only anchors.
- The first click starts a range and does not call `onChange`; the second closes it.
- Include a visible summary of the chosen range outside the grid.

## Composition recipes

**Hotel stay**

````tsx
<RangeCalendar.Root defaultValue={{ start, end }}>…</RangeCalendar.Root>```

**Report period**

```tsx
<RangeCalendar.Root maxValue={today(getLocalTimeZone())}>…</RangeCalendar.Root>```

**Inside a DateRangePicker**

```tsx
<DateRangePicker.Popover><RangeCalendar.Root>…</RangeCalendar.Root></DateRangePicker.Popover>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Reuse the Calendar parts | Copy the grid markup |
| Show the chosen range in text | Rely on the highlight alone |
| Constrain with min/max | Validate after submit |

## Related

Components/Calendar · Components/DateRangePicker · guides/i18n
````
