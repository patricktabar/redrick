'use client';

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Button } from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Tooltip } from '../tooltip/tooltip.tsx';
import './schedule.css';

/**
 * An event surface: a month grid, a week and a day laid out on a time scale.
 *
 * The hook owns every calculation — the window, which day each event lands on, where a block sits
 * vertically, which lane it takes when two blocks share a slot — and the parts only render what it
 * returns. The pixels per hour are declared once, in `useSchedule`: a grid in CSS and positions in JS
 * is how calendars drift a half hour apart on the first density change.
 */

export const SCHEDULE_VIEWS = ['day', 'week', 'month'] as const;
export type ScheduleView = (typeof SCHEDULE_VIEWS)[number];
export const SCHEDULE_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type ScheduleTone = (typeof SCHEDULE_TONES)[number];

export interface ScheduleEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  /** Drawn in the all-day row instead of the time grid. */
  allDay?: boolean;
  tone?: ScheduleTone;
  /**
   * A second line inside the block — a place, a client.
   *
   * A month or all-day chip is one line and draws `title` alone; it carries this value in its native `title`
   * attribute instead, so the string is reachable on hover without costing the cell a chip.
   */
  meta?: ReactNode;
}

/** Where a block sits in its column. `stack` means it overlaps a block with the same start. */
export type ScheduleLane = 'full' | 'left' | 'right' | 'stack';

export interface PositionedEvent extends ScheduleEvent {
  /** Index into `days` — the column the block belongs to. */
  dayIndex: number;
  /** Pixels from the top of the grid; 0 for a month or an all-day event. */
  top: number;
  height: number;
  lane: ScheduleLane;
}

export interface ScheduleLabels {
  today: string;
  previous: string;
  next: string;
  day: string;
  week: string;
  month: string;
  /** «+2 altri» — `{n}` is replaced with the count. */
  more: string;
  allDay: string;
}

const DEFAULT_LABELS: ScheduleLabels = {
  today: 'Today',
  previous: 'Previous period',
  next: 'Next period',
  day: 'Day',
  week: 'Week',
  month: 'Month',
  more: '+{n} more',
  allDay: 'All day',
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1);

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const startOfWeek = (date: Date, weekStartsOn: number) => {
  const day = startOfDay(date);
  return addDays(day, -((day.getDay() - weekStartsOn + 7) % 7));
};

const minutesOfDay = (date: Date) => date.getHours() * 60 + date.getMinutes();

/**
 * A native tooltip can only carry text, and `meta` is a `ReactNode`: a string or a number reaches the chip, an
 * element stays with the block that can draw it. Without this guard an element meta would tooltip as
 * `[object Object]`.
 */
function metaText(meta: ReactNode): string | null {
  if (typeof meta === 'string') return meta.trim() || null;
  if (typeof meta === 'number') return String(meta);
  return null;
}

/**
 * What a chip says in its `title` attribute. A month cell has room for two or three single-line chips, so the
 * chip draws `title` and never `meta` — the block owns the second line. The value is not thrown away: it rides
 * in the tooltip, after the time the chip already draws. `title` is always present, so an event without a time
 * and without meta still tooltips its own name.
 */
function chipTitle(event: ScheduleEvent, time: string | null): string {
  return [event.title, time, metaText(event.meta)].filter((part) => part !== null && part !== '').join(' · ');
}

/**
 * One deterministic rule for a slot two blocks share:
 *
 * - one event → the full column;
 * - two events with the **same start** → the second stacks over the first (the pane goes glass);
 * - two events with **different starts** → side by side, because a stagger already gives each one a
 *   readable band;
 * - three or more → side by side, evenly.
 */
function laneFor(cluster: ScheduleEvent[]): (event: ScheduleEvent, index: number) => ScheduleLane {
  const head = cluster[0];
  if (cluster.length === 1 || !head) return () => 'full';
  const sameStart = cluster.every((event) => minutesOfDay(event.start) === minutesOfDay(head.start));
  if (cluster.length === 2 && sameStart) {
    return (_event, index) => (index === 1 ? 'stack' : 'full');
  }
  return (_event, index) => (index % 2 === 0 ? 'left' : 'right');
}

export interface UseScheduleOptions {
  events: ScheduleEvent[];
  /** The window to draw. */
  view?: ScheduleView;
  defaultView?: ScheduleView;
  onViewChange?: (view: ScheduleView) => void;
  /** Any date inside the window; navigate by moving it. */
  defaultAnchor?: Date;
  onAnchorChange?: (date: Date) => void;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: number;
  /** Days drawn in the week view. Seven is a week; three is what fits a phone. */
  weekDays?: number;
  /** The only place the time scale is declared. */
  hourHeight?: number;
  /** The first and last hour the day and week grids draw. */
  dayStart?: number;
  dayEnd?: number;
  /** Injectable so a test and a screenshot can pin the hour. */
  now?: Date;
  /** A BCP 47 tag; defaults to the runtime's. */
  locale?: string;
  labels?: Partial<ScheduleLabels>;
  /** The block the consumer has open. Selection is the consumer's state, not the hook's. */
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}

export interface ScheduleApi {
  view: ScheduleView;
  setView: (view: ScheduleView) => void;
  anchor: Date;
  days: Date[];
  weeks: Date[][];
  events: ScheduleEvent[];
  positioned: PositionedEvent[];
  allDay: PositionedEvent[];
  hourHeight: number;
  dayStart: number;
  dayEnd: number;
  title: string;
  labels: ScheduleLabels;
  locale?: string;
  weekStartsOn: number;
  goToday: () => void;
  goPrevious: () => void;
  goNext: () => void;
  isToday: (date: Date) => boolean;
  now: Date;
  selectedId: string | null;
  select: (id: string | null) => void;
}

export function useSchedule(options: UseScheduleOptions): ScheduleApi {
  const {
    events,
    defaultView = 'month',
    weekStartsOn = 1,
    hourHeight = 44,
    dayStart = 7,
    dayEnd = 19,
    locale,
    now,
  } = options;

  const [viewState, setViewState] = useState<ScheduleView>(defaultView);
  const [anchorState, setAnchorState] = useState<Date>(() => startOfDay(options.defaultAnchor ?? new Date()));
  const view = options.view ?? viewState;
  const anchor = anchorState;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...options.labels }), [options.labels]);

  const setView = useCallback(
    (next: ScheduleView) => {
      setViewState(next);
      options.onViewChange?.(next);
    },
    [options],
  );

  const moveTo = useCallback(
    (next: Date) => {
      setAnchorState(next);
      options.onAnchorChange?.(next);
    },
    [options],
  );

  const window_ = useMemo(() => {
    if (view === 'month') {
      const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
      const start = startOfWeek(first, weekStartsOn);
      const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
      const end = addDays(startOfWeek(last, weekStartsOn), 6);
      const days: Date[] = [];
      for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) days.push(cursor);
      return { start, end: addDays(end, 1), days };
    }
    if (view === 'week') {
      const count = options.weekDays ?? 7;
      // A narrow week opens on the day you are looking at, not on a Monday three columns offscreen.
      const start = count < 7 ? startOfDay(anchor) : startOfWeek(anchor, weekStartsOn);
      return {
        start,
        end: addDays(start, count),
        days: Array.from({ length: count }, (_, i) => addDays(start, i)),
      };
    }
    const start = startOfDay(anchor);
    return { start, end: addDays(start, 1), days: [start] };
  }, [anchor, view, weekStartsOn, options.weekDays]);

  const { days, start, end } = window_;

  const inWindow = useMemo(
    () => events.filter((event) => event.end > start && event.start < end),
    [events, start, end],
  );

  const positioned = useMemo<PositionedEvent[]>(() => {
    const out: PositionedEvent[] = [];
    if (view === 'month') {
      days.forEach((day, dayIndex) => {
        const dayEvents = inWindow
          .filter((event) => sameDay(event.start, day) || (event.start < day && event.end > day))
          .sort((a, b) => a.start.getTime() - b.start.getTime());
        // Every event of the day: the grid decides how many chips fit and turns the rest into a count.
        dayEvents.forEach((event) => {
          out.push({ ...event, dayIndex, top: 0, height: 0, lane: 'full' });
        });
      });
      return out;
    }

    days.forEach((day, dayIndex) => {
      const dayEvents = inWindow
        .filter((event) => !event.allDay && event.start < addDays(day, 1) && event.end > day)
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      // Cluster consecutive overlapping events, then lay each cluster out with one rule.
      const clusters: ScheduleEvent[][] = [];
      for (const event of dayEvents) {
        const current = clusters.at(-1);
        const last = current?.at(-1);
        if (current && last && event.start < last.end) current.push(event);
        else clusters.push([event]);
      }

      for (const cluster of clusters) {
        const lane = laneFor(cluster);
        cluster.forEach((event, index) => {
          // Both edges in minutes from the top of the grid, then clamped to the drawn window.
          const startMinutes = Math.max(0, minutesOfDay(event.start) - dayStart * 60);
          const endMinutes = Math.min(
            (dayEnd - dayStart) * 60,
            minutesOfDay(event.end) - dayStart * 60 + (sameDay(event.start, event.end) ? 0 : 24 * 60),
          );
          out.push({
            ...event,
            dayIndex,
            top: (startMinutes / 60) * hourHeight,
            height: Math.max(22, ((endMinutes - startMinutes) / 60) * hourHeight),
            lane: lane(event, index),
          });
        });
      }
    });
    return out;
  }, [days, inWindow, view, dayStart, dayEnd, hourHeight]);

  const allDay = useMemo<PositionedEvent[]>(
    () =>
      inWindow
        .filter((event) => event.allDay)
        .flatMap((event) =>
          days
            .map((day, dayIndex) =>
              event.start < addDays(day, 1) && event.end > day
                ? { ...event, dayIndex, top: 0, height: 0, lane: 'full' as ScheduleLane }
                : null,
            )
            .filter((entry): entry is PositionedEvent => entry !== null),
        ),
    [inWindow, days],
  );

  const title = useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions, date: Date) =>
      new Intl.DateTimeFormat(locale, options).format(date);
    if (view === 'month') {
      const text = format({ month: 'long', year: 'numeric' }, anchor);
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
    if (view === 'week') {
      const first = days[0] ?? anchor;
      const last = days[days.length - 1] ?? anchor;
      const sameMonth = first.getMonth() === last.getMonth();
      return sameMonth
        ? `${first.getDate()} – ${format({ day: 'numeric', month: 'long', year: 'numeric' }, last)}`
        : `${format({ day: 'numeric', month: 'short' }, first)} – ${format({ day: 'numeric', month: 'long', year: 'numeric' }, last)}`;
    }
    return format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, anchor);
  }, [view, anchor, days, locale]);

  const goToday = useCallback(() => moveTo(startOfDay(new Date())), [moveTo]);
  const goPrevious = useCallback(() => {
    if (view === 'month') moveTo(addMonths(anchor, -1));
    else if (view === 'week') moveTo(addDays(anchor, -7));
    else moveTo(addDays(anchor, -1));
  }, [anchor, view, moveTo]);
  const goNext = useCallback(() => {
    if (view === 'month') moveTo(addMonths(anchor, 1));
    else if (view === 'week') moveTo(addDays(anchor, 7));
    else moveTo(addDays(anchor, 1));
  }, [anchor, view, moveTo]);

  // The same clock decides «today» and the hour line. Two clocks is how a story that pins 10 December
  // draws its ring on the real 12th.
  const today = startOfDay(now ?? new Date());
  const isToday = useCallback((date: Date) => sameDay(date, today), [today]);

  const weeks = useMemo(() => {
    const out: Date[][] = [];
    for (let index = 0; index < days.length; index += 7) out.push(days.slice(index, index + 7));
    return out;
  }, [days]);

  return {
    view,
    setView,
    anchor,
    days,
    weeks,
    events,
    positioned,
    allDay,
    hourHeight,
    dayStart,
    dayEnd,
    title,
    labels,
    locale,
    weekStartsOn,
    goToday,
    goPrevious,
    goNext,
    isToday,
    now: now ?? new Date(),
    selectedId: options.selectedId ?? null,
    select: (id) => options.onSelect?.(id),
  };
}

const ScheduleContext = createContext<ScheduleApi | null>(null);

function useScheduleApi(part: string): ScheduleApi {
  const api = useContext(ScheduleContext);
  if (!api) throw new Error(`Schedule.${part} must be rendered inside <Schedule>.`);
  return api;
}

export interface ScheduleProps extends HTMLAttributes<HTMLDivElement> {
  /** The object `useSchedule` returned. The parent owns it; the parts read it. */
  schedule: ScheduleApi;
  children: ReactNode;
}

/** The shell. It provides the hook's answer and nothing else. */
export const Schedule = forwardRef<HTMLDivElement, ScheduleProps>(function Schedule(
  { schedule, className, children, ...props },
  ref,
) {
  return (
    <ScheduleContext.Provider value={schedule}>
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-schedule')}
        className={cx('rdk-schedule', className)}
        data-view={schedule.view}
        {...props}
      >
        {children}
      </div>
    </ScheduleContext.Provider>
  );
});

Schedule.displayName = 'Schedule';

export interface ScheduleHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export const ScheduleHeader = forwardRef<HTMLDivElement, ScheduleHeaderProps>(function ScheduleHeader(
  { className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__header')}
      className={cx('rdk-schedule__header', className)}
      {...props}
    >
      {children}
    </div>
  );
});

ScheduleHeader.displayName = 'Schedule.Header';

export interface ScheduleTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3';
}

export const ScheduleTitle = forwardRef<HTMLHeadingElement, ScheduleTitleProps>(function ScheduleTitle(
  { className, as: Tag = 'h2', ...props },
  ref,
) {
  const api = useScheduleApi('Title');
  return (
    <Tag
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__title')}
      className={cx('rdk-schedule__title', className)}
      aria-live='polite'
      {...props}
    >
      {api.title}
    </Tag>
  );
});

ScheduleTitle.displayName = 'Schedule.Title';

export interface ScheduleNavProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export const ScheduleNav = forwardRef<HTMLDivElement, ScheduleNavProps>(function ScheduleNav(
  { className, children, ...props },
  ref,
) {
  const api = useScheduleApi('Nav');
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__nav')}
      className={cx('rdk-schedule__nav', className)}
      role='group'
      {...props}
    >
      {children ?? (
        <>
          <button
            type='button'
            {...part('rdk-schedule__step')}
            data-rdk-focus='control'
            aria-label={api.labels.previous}
            onClick={api.goPrevious}
          >
            <Chevron slots={-1} />
          </button>
          <button
            type='button'
            {...part('rdk-schedule__today')}
            data-rdk-focus='control'
            onClick={api.goToday}
          >
            {api.labels.today}
          </button>
          <button
            type='button'
            {...part('rdk-schedule__step')}
            data-rdk-focus='control'
            aria-label={api.labels.next}
            onClick={api.goNext}
          >
            <Chevron slots={1} />
          </button>
        </>
      )}
    </div>
  );
});

ScheduleNav.displayName = 'Schedule.Nav';

function Chevron({ slots }: { slots: -1 | 1 }) {
  return (
    <svg
      viewBox='0 0 16 16'
      aria-hidden='true'
      {...part('rdk-schedule__chevron')}
      data-slots={slots}
    >
      <path
        d={slots === 1 ? 'M6 3.5 10.5 8 6 12.5' : 'M10 3.5 5.5 8l4.5 4.5'}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

export interface ScheduleViewSwitcherProps {
  className?: string;
  /** Button labels; the defaults are the hook's English ones. */
  labels?: Partial<Pick<ScheduleLabels, 'day' | 'week' | 'month'>>;
}

export const ScheduleViewSwitcher = forwardRef<HTMLDivElement, ScheduleViewSwitcherProps>(function ScheduleViewSwitcher(
  { className, labels },
  ref,
) {
  const api = useScheduleApi('ViewSwitcher');
  const views: ScheduleView[] = ['day', 'week', 'month'];
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__switch')}
      className={cx('rdk-schedule__switch', className)}
      role='tablist'
      aria-label={api.title}
      onKeyDown={(event) => {
        const index = views.indexOf(api.view);
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        const next = views[(index + step + views.length) % views.length];
        if (next) api.setView(next);
      }}
    >
      {views.map((view) => (
        <button
          key={view}
          type='button'
          role='tab'
          {...part('rdk-schedule__switch-tab')}
          data-rdk-focus='control'
          aria-selected={api.view === view}
          tabIndex={api.view === view ? 0 : -1}
          onClick={() => api.setView(view)}
        >
          {labels?.[view] ?? api.labels[view]}
        </button>
      ))}
    </div>
  );
});

ScheduleViewSwitcher.displayName = 'Schedule.ViewSwitcher';

export interface ScheduleMonthGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Draws up to `maxPerDay` chips; the rest become «+n». */
  maxPerDay?: number;
  /** Replace a day cell entirely. */
  renderDay?: (day: Date, events: PositionedEvent[]) => ReactNode;
}

export const ScheduleMonthGrid = forwardRef<HTMLDivElement, ScheduleMonthGridProps>(function ScheduleMonthGrid(
  { className, maxPerDay = 2, renderDay, ...props },
  ref,
) {
  const api = useScheduleApi('MonthGrid');
  const weekdays = api.days
    .slice(0, 7)
    .map((day) => new Intl.DateTimeFormat(api.locale, { weekday: 'short' }).format(day));
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__month')}
      className={cx('rdk-schedule__month', className)}
      {...props}
    >
      <div
        {...part('rdk-schedule__weekdays')}
        aria-hidden='true'
      >
        {weekdays.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div {...part('rdk-schedule__weeks')}>
        {api.weeks.map((week) => (
          <div
            key={week[0]?.toISOString() ?? 'week'}
            {...part('rdk-schedule__week')}
            role='row'
          >
            {week.map((day) => {
              const dayEvents = api.positioned.filter((event) => api.days[event.dayIndex]?.getTime() === day.getTime());
              if (renderDay) {
                return (
                  <div
                    key={day.toISOString()}
                    {...part('rdk-schedule__day')}
                    role='gridcell'
                  >
                    {renderDay(day, dayEvents)}
                  </div>
                );
              }
              return (
                <MonthDay
                  key={day.toISOString()}
                  day={day}
                  events={dayEvents}
                  max={maxPerDay}
                  api={api}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
});

ScheduleMonthGrid.displayName = 'Schedule.MonthGrid';

function MonthDay({ day, events, max, api }: { day: Date; events: PositionedEvent[]; max: number; api: ScheduleApi }) {
  const outside = day.getMonth() !== api.anchor.getMonth();
  const shown = events.slice(0, max);
  const hidden = events.length - shown.length;
  return (
    <div
      {...part('rdk-schedule__day')}
      role='gridcell'
      data-outside={outside ? '' : undefined}
      data-today={api.isToday(day) ? '' : undefined}
      aria-label={new Intl.DateTimeFormat(api.locale, { dateStyle: 'full' }).format(day)}
    >
      <span {...part('rdk-schedule__day-number')}>{day.getDate()}</span>
      <div {...part('rdk-schedule__chips')}>
        {shown.map((event) => {
          // An all-day event has no time to show: week/day sends it to the all-day lane, so month has to agree or the
          // same event reads "00:00 DURC in scadenza" in one view and "DURC in scadenza" in the other.
          const time = event.allDay
            ? null
            : new Intl.DateTimeFormat(api.locale, {
                hour: '2-digit',
                minute: '2-digit',
              }).format(event.start);
          return (
            <Tooltip.Trigger
              key={event.id}
              delay={400}
            >
              <Button
                {...part('rdk-schedule__chip')}
                data-rdk-focus='control'
                data-tone={event.tone ?? 'neutral'}
              >
                <span
                  {...part('rdk-schedule__chip-dot')}
                  aria-hidden='true'
                />
                {time ? <span {...part('rdk-schedule__chip-time')}>{time}</span> : null}
                <span {...part('rdk-schedule__chip-label')}>{event.title}</span>
              </Button>
              {/* One line, deliberately: the chip draws the dot, the time and the title. `meta` is the block's
                  second line — here it would cost the cell one of its two chips — so it rides in the tooltip. */}
              <Tooltip.Root>{chipTitle(event, time)}</Tooltip.Root>
            </Tooltip.Trigger>
          );
        })}
        {hidden > 0 ? (
          <span {...part('rdk-schedule__more')}>{api.labels.more.replace('{n}', String(hidden))}</span>
        ) : null}
      </div>
      <div
        {...part('rdk-schedule__dots')}
        aria-hidden='true'
      >
        {events.slice(0, 3).map((event) => (
          <span
            key={event.id}
            {...part('rdk-schedule__dot')}
            data-tone={event.tone ?? 'neutral'}
          />
        ))}
        {events.length > 3 ? <span {...part('rdk-schedule__dot-more')}>+{events.length - 3}</span> : null}
      </div>
    </div>
  );
}

export type ScheduleWeekGridProps = HTMLAttributes<HTMLDivElement>;

export const ScheduleWeekGrid = forwardRef<HTMLDivElement, ScheduleWeekGridProps>(function ScheduleWeekGrid(
  { className, ...props },
  ref,
) {
  const api = useScheduleApi('WeekGrid');
  const hours = Array.from({ length: api.dayEnd - api.dayStart }, (_, index) => api.dayStart + index);
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__week-grid')}
      className={cx('rdk-schedule__week-grid', className)}
      style={{ '--rdk-schedule-hour-height': `${api.hourHeight}px` } as React.CSSProperties}
      {...props}
    >
      <div
        {...part('rdk-schedule__hours')}
        aria-hidden='true'
      >
        {hours.map((hour) => (
          <span key={hour}>{String(hour).padStart(2, '0')}:00</span>
        ))}
      </div>
      {api.days.map((day, dayIndex) => (
        <div
          key={day.toISOString()}
          {...part('rdk-schedule__col')}
          data-today={api.isToday(day) ? '' : undefined}
          data-weekend={day.getDay() === 0 || day.getDay() === 6 ? '' : undefined}
        >
          {api.positioned
            .filter((event) => event.dayIndex === dayIndex)
            .map((event) => (
              <ScheduleEventBlock
                key={event.id}
                event={event}
                api={api}
              />
            ))}
          {api.isToday(day) ? <ScheduleNowLine api={api} /> : null}
        </div>
      ))}
    </div>
  );
});

ScheduleWeekGrid.displayName = 'Schedule.WeekGrid';

export function ScheduleEventBlock({ event, api }: { event: PositionedEvent; api: ScheduleApi }) {
  const time = new Intl.DateTimeFormat(api.locale, { hour: '2-digit', minute: '2-digit' }).format(event.start);
  return (
    <Tooltip.Trigger delay={400}>
      <Button
        {...part('rdk-schedule__event')}
        data-rdk-focus='control'
        data-tone={event.tone ?? 'neutral'}
        data-lane={event.lane}
        data-short={event.height < 45 ? '' : undefined}
        data-selected={api.selectedId === event.id ? '' : undefined}
        onPress={() => api.select(api.selectedId === event.id ? null : event.id)}
        style={{ top: event.top, height: event.height }}
      >
        <span {...part('rdk-schedule__event-title')}>{event.title}</span>
        <span {...part('rdk-schedule__event-meta')}>
          {time}
          {event.meta ? ` · ${event.meta}` : null}
        </span>
      </Button>
      <Tooltip.Root>{`${event.title} · ${time}`}</Tooltip.Root>
    </Tooltip.Trigger>
  );
}

function ScheduleNowLine({ api }: { api: ScheduleApi }) {
  const minutes = minutesOfDay(api.now) / 60;
  if (minutes < api.dayStart || minutes > api.dayEnd) return null;
  return (
    <div
      {...part('rdk-schedule__now')}
      style={{ top: (minutes - api.dayStart) * api.hourHeight }}
      aria-hidden='true'
    />
  );
}

export type ScheduleAllDayRowProps = HTMLAttributes<HTMLDivElement>;

export const ScheduleAllDayRow = forwardRef<HTMLDivElement, ScheduleAllDayRowProps>(function ScheduleAllDayRow(
  { className, ...props },
  ref,
) {
  const api = useScheduleApi('AllDayRow');
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__allday')}
      className={cx('rdk-schedule__allday', className)}
      {...props}
    >
      <span {...part('rdk-schedule__allday-label')}>{api.labels.allDay}</span>
      {api.days.map((day, dayIndex) => (
        <div
          key={day.toISOString()}
          {...part('rdk-schedule__allday-cell')}
        >
          {api.allDay
            .filter((event) => event.dayIndex === dayIndex)
            .map((event) => (
              <Tooltip.Trigger
                key={event.id}
                delay={400}
              >
                <Button
                  {...part('rdk-schedule__chip', 'rdk-schedule__chip--allday')}
                  data-rdk-focus='control'
                  data-tone={event.tone ?? 'neutral'}
                >
                  <span
                    {...part('rdk-schedule__chip-dot')}
                    aria-hidden='true'
                  />
                  <span {...part('rdk-schedule__chip-label')}>{event.title}</span>
                </Button>
                <Tooltip.Root>{chipTitle(event, null)}</Tooltip.Root>
              </Tooltip.Trigger>
            ))}
        </div>
      ))}
    </div>
  );
});

ScheduleAllDayRow.displayName = 'Schedule.AllDayRow';

/** The whole surface for the current view: month grid, or all-day row and week grid. */
export interface ScheduleViewsProps extends HTMLAttributes<HTMLDivElement> {
  maxPerDay?: number;
}

export const ScheduleViews = forwardRef<HTMLDivElement, ScheduleViewsProps>(function ScheduleViews(
  { className, maxPerDay, ...props },
  ref,
) {
  const api = useScheduleApi('Views');
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-schedule__views')}
      className={cx('rdk-schedule__views', className)}
      style={{ '--rdk-schedule-columns': api.days.length } as React.CSSProperties}
      {...props}
    >
      {api.view === 'month' ? (
        <ScheduleMonthGrid maxPerDay={maxPerDay} />
      ) : (
        <>
          <ScheduleWeekHeader />
          <ScheduleAllDayRow />
          <ScheduleWeekGrid />
        </>
      )}
    </div>
  );
});

ScheduleViews.displayName = 'Schedule.Views';

function ScheduleWeekHeader() {
  const api = useScheduleApi('WeekHeader');
  return (
    <div
      {...part('rdk-schedule__cols-head')}
      aria-hidden='true'
    >
      <span {...part('rdk-schedule__cols-gutter')} />
      {api.days.map((day) => (
        <span
          key={day.toISOString()}
          {...part('rdk-schedule__col-head')}
          data-today={api.isToday(day) ? '' : undefined}
        >
          <b>{new Intl.DateTimeFormat(api.locale, { weekday: 'short' }).format(day)}</b>
          <span>{day.getDate()}</span>
        </span>
      ))}
    </div>
  );
}

export { Schedule as Root };
