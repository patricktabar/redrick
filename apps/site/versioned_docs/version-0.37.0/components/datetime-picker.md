---
title: DateTimePicker
---

# DateTimePicker

## Purpose

One field for a date **and** a time, single or range. The date and time segments sit in the same
`DateInput` — the same React Aria `DatePicker` / `DateRangePicker` primitives behind `DatePicker` and
`TimeField` — so typing a full date-time is as fast as picking one from the calendar. `granularity`
chooses hour, minute or second; `hourCycle` chooses the 12- or 24-hour clock.

## Anatomy

| Part | RAC export | Responsibility |
| --- | --- | --- |
| `DateTimePicker.Root` | `DatePicker / DateRangePicker` | value, granularity, hour cycle and popover state; `selectionMode='single' \| 'range'` |
| `DateTimePicker.Label` | `Label` | names the field |
| `DateTimePicker.Group` | `Group` | bordered row holding the segments and the trigger |
| `DateTimePicker.Input` | `DateInput` | the single date-time segments |
| `DateTimePicker.StartInput / .Separator / .EndInput` | `DateInput` + span | the range pair |
| `DateTimePicker.Segment` | `DateSegment` | one editable date or time part |
| `DateTimePicker.Button` | `Button` | opens the calendar; carries the calendar icon |
| `DateTimePicker.Popover` | `Popover` | anchored surface containing a `Calendar` or `RangeCalendar` |
| `DateTimePicker.Description / .Error` | `Text / FieldError` | helper and validation text |

## Usage

```tsx
<DateTimePicker.Root defaultValue={parseDateTime('2026-05-12T09:30')}>
  <DateTimePicker.Label>Starts at</DateTimePicker.Label>
  <DateTimePicker.Group>
    <DateTimePicker.Input>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.Input>
    <DateTimePicker.Button aria-label='Open calendar' />
  </DateTimePicker.Group>
  <DateTimePicker.Popover>
    <Calendar.Root>{/* header, grid */}</Calendar.Root>
  </DateTimePicker.Popover>
</DateTimePicker.Root>
```

<Canvas name="Playground" family="datetime-picker" />

## Range

`selectionMode='range'` swaps the single input for `StartInput`, `Separator` and `EndInput`, and puts a
`RangeCalendar` in the popover. Both ends carry their own date and time segments.

```tsx
<DateTimePicker.Root
  selectionMode='range'
  defaultValue={{ start: parseDateTime('2026-05-10T09:00'), end: parseDateTime('2026-05-14T17:30') }}
>
  <DateTimePicker.Label>Window</DateTimePicker.Label>
  <DateTimePicker.Group>
    <DateTimePicker.StartInput>{(s) => <DateTimePicker.Segment segment={s} />}</DateTimePicker.StartInput>
    <DateTimePicker.Separator />
    <DateTimePicker.EndInput>{(s) => <DateTimePicker.Segment segment={s} />}</DateTimePicker.EndInput>
    <DateTimePicker.Button aria-label='Open calendar' />
  </DateTimePicker.Group>
</DateTimePicker.Root>
```

<Canvas name="Range" family="datetime-picker" />

## Clock and seconds

`hourCycle={24}` renders a 24-hour clock with no day-period segment; leave it out to follow the locale.
`granularity='second'` adds the seconds segment, while the default `'minute'` shows date, hour and minute.

<Canvas name="TwelveHour" family="datetime-picker" />

<Canvas name="WithSeconds" family="datetime-picker" />

## Validation and states

`isInvalid` paints the field border and the helper in the danger tone and reveals `DateTimePicker.Error`;
`isDisabled` disables every segment and the calendar trigger. `DateTimePicker.Description` is the helper
text. Both share the field contract with `DatePicker` and `TimeField`.

<Canvas name="Invalid" family="datetime-picker" />

<Canvas name="Disabled" family="datetime-picker" />

## Sizes

`size` follows the control ladder: `sm` 28px, `md` 32px, `lg` 40px.

## Tokens

| Variable | Default |
| --- | --- |
| `--rdk-datepicker__group` | row height and padding |
| `--rdk-date__group` | shared field box |
| `--rdk-datepicker__button` | calendar trigger |

## Accessibility

- The field is one labelled group; every date and time part is a spinbutton, so Up/Down steps it and
  typing digits edits it.
- The calendar trigger is named by the field; the popover closes on Escape and returns focus to it.
- The separator in range mode is decorative (`aria-hidden`), not a focus stop.
- `hourCycle` changes the display only; the value is always a full date-time.

## Do / Don't

| Do | Don't |
| --- | --- |
| Pass a `CalendarDateTime` / `ZonedDateTime` value | Pass a date-only value and expect a time |
| Set `granularity='second'` only when seconds matter | Show seconds on every field |
| Reuse `Calendar` / `RangeCalendar` in the popover | Build a second grid |

## Related

Components/DatePicker · Components/DateRangePicker · Components/TimeField · Components/Calendar
