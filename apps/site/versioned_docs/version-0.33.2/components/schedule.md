---
title: Schedule
---

# Schedule

A month, a week and a day, for anything with a start: appointments, deadlines, shifts.

<Canvas name="Playground" family="schedule" />
<!-- controls: Playground -->

## One hook, and parts that do not calculate

`useSchedule` returns the window, the days, every event already placed on its day and its lane, the
title in the caller's locale, and the navigation. The parts render that answer and nothing else:

| Part | Job |
| --- | --- |
| `Schedule` | the shell; provides the hook's answer through context |
| `Schedule.Header` / `.Title` / `.Nav` / `.ViewSwitcher` | the chrome |
| `Schedule.Views` | month grid, or the all-day row and the week grid |
| `Schedule.MonthGrid` / `.WeekGrid` / `.AllDayRow` | the three surfaces |
| `Schedule.EventBlock` | one block: tone, lane, short, selected |

The consumer owns the event model. A `ScheduleEvent` is `{ id, title, start, end, allDay?, tone?, meta? }` —
no calendar library types, no `CalendarDate` in the middle of your database rows.

## All-day events are whole days, and the end is exclusive

`allDay: true` means the event occupies days, not hours: week and day views send it to the all-day lane, and the
month grid renders it as a chip with no time. Set `start` to the day's midnight and `end` to the **next** day's
midnight — the end is exclusive, so a one-day event is `start: D 00:00, end: D+1 00:00`. `end = start` is a
zero-length entry, and a deadline that ends at 23:59 shows up on the wrong day when the view crosses a timezone.

## A chip omits `meta` — the block draws it

`meta` is drawn in exactly one place: the **second line of the event block**, in the week and day grids. A month
cell and the all-day row have no second line. Their chip is a dot, the time when there is one, and the title —
because a month cell has room for two or three single-line chips, and a second line would cost it one of them.

The value is not thrown away. Every chip is a `Tooltip` trigger — the system's own tooltip, the same one a
button or an icon uses — so what opens on hover or focus reads:

- `title · meta` on an all-day chip (month or all-day row);
- `title · time · meta` on a timed month chip, after the time the chip already draws;
- `title · time` (or just `title`) when the event has no `meta`.

Nothing is drawn and nothing moves: the tooltip costs no layout. `meta` is a `ReactNode`, and the tooltip carries
text, so a string or a number reaches the chip and an element stays with the block that can draw it.

The chip is a button so the tooltip has a trigger that takes focus: the value opens on keyboard focus as well as
on hover, and a chip never falls back to the browser's native `title` bubble. A flow that must expose `meta`
without a pointer can still render it beside the calendar, as the consumer does today with the legend.

**Do not compose a `meta` string expecting a chip to render it.** On month and all-day views that string exists
only in the tooltip; if a reader must see it without hovering, put it in `title`, which the chip does draw.

## The scale is declared once

```ts
const schedule = useSchedule({ events, hourHeight: 44, dayStart: 7, dayEnd: 19 });
```

`hourHeight` is written to `--rdk-schedule-hour-height` and used to position every block. Change it and the
grid, the labels and the blocks move together. A grid in CSS and positions in JS is how a calendar drifts
half an hour apart on the first density change.

## Two events in one slot have one rule

- **Different starts** → side by side: the stagger already gives each one a readable band.
- **The same start** → the second stacks over the first, and the pane goes glass (`backdrop-filter`), so the
  block underneath still shows through. A 50/50 split of two identical starts leaves neither title readable.

The state gives the block back the width the neighbour took away: hover, keyboard focus and selection all
take the full column and widen the title to two lines. Selection is the consumer's state — pass
`selectedId` and `onSelect` — and it renders as one step deeper in the block's own tone, not as a ring.

## Narrow viewports

```ts
useSchedule({ events, weekDays: 3 }); // a week of seven 46px columns is not a week
```

Seven columns at 390px leave 46px each: the month chips become dots, and the week starts on the day you are
looking at. Pass `weekDays: 3` from a media query in the app — the hook does not sniff the viewport.

## Rules

- **Texture on the block, never on the canvas.** A shallow gradient of the block's own tone; the surface
  stays quiet and an event still reads as an object.
- **The hour line goes over the block, under its words.** A marker that hides behind an event is not a
  marker; one that strikes the title is a bug.
- **`labels` is the caller's.** The component ships English defaults and nothing else.
- **Regressions here are pixels, not snapshots.** The four stories — month, week, day, narrow — are the
  surface to screenshot when a token moves.
