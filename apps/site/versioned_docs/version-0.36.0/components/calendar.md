---
title: Calendar
---

# Calendar

## Calendar

## Purpose

A month grid for picking a date by sight. It is the content of a DatePicker popover; embed it inline only when the date is the main task.

## Anatomy

| Part                  | RAC export            | Responsibility                                                     |
| --------------------- | --------------------- | ------------------------------------------------------------------ | ---------------- |
| `Calendar.Root`       | `Calendar`            | focus, selection, month navigation                                 |
| `Calendar.Header`     | `—`                   | row holding the heading and nav buttons                            |
| `Calendar.Heading`    | `CalendarHeading`     | formatted month and year from the locale                           |
| `Calendar.NavButton`  | `Button slot=previous | next`                                                              | month navigation |
| `Calendar.Grid`       | `CalendarGrid`        | the 7-column table                                                 |
| `Calendar.HeaderCell` | `CalendarHeaderCell`  | weekday labels                                                     |
| `Calendar.Cell`       | `CalendarCell`        | one day; `data-selected`, `data-outside-month`, `data-unavailable` |

## Usage

```tsx

<Calendar.Root aria-label='Due date'>
  <Calendar.Header>
    <Calendar.NavButton
      direction='previous'
      aria-label='Previous month'
    />
    <Calendar.Heading />
    <Calendar.NavButton
      direction='next'
      aria-label='Next month'
    />
  </Calendar.Header>
  <Calendar.Grid>
    <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
    <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
  </Calendar.Grid>
</Calendar.Root>;
```

<Canvas name="Playground" family="calendar" />

## Disabled

<Canvas name="Disabled" family="calendar" />

## Cell states

| Attribute            | Meaning                                  |
| -------------------- | ---------------------------------------- |
| `data-selected`      | chosen day                               |
| `data-outside-month` | padding day from the previous/next month |
| `data-unavailable`   | blocked by `isDateUnavailable`           |
| `data-disabled`      | outside `minValue`/`maxValue`            |

## Tokens

| Variable                  | Default                          |
| ------------------------- | -------------------------------- |
| `--rdk-calendar-cell`     | 32px × --rdk-scale-space per day |
| `--rdk-tone-accent-solid` | selected day                     |

## Accessibility

- The grid is a `grid` with one row per week; arrow keys move by day, PageUp/PageDown by month.
- Nav buttons need `aria-label` — the glyph alone names nothing.
- Weekday headers come from the locale through RAC.

## Composition recipes

**Inline booking calendar**

````tsx
<Calendar.Root aria-label="Stay">…</Calendar.Root>```

**Blocked days**

```tsx
<Calendar.Root isDateUnavailable={(d) => isWeekend(d)}>…</Calendar.Root>```

**Inside a DatePicker**

```tsx
<DatePicker.Popover><Calendar.Root>…</Calendar.Root></DatePicker.Popover>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Let the locale name months | Hard-code English labels |
| Style all four cell states | Make unavailable days look only slightly dimmer |
| Keep it inside a surface | Float a bare calendar on the page |

## Related

Components/DatePicker · Components/RangeCalendar · guides/i18n
````
