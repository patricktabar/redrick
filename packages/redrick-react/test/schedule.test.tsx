import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import {
  Schedule,
  ScheduleAllDayRow,
  ScheduleHeader,
  ScheduleNav,
  ScheduleTitle,
  ScheduleViewSwitcher,
  ScheduleViews,
  useSchedule,
  type ScheduleEvent,
} from '../src/components/schedule/schedule.tsx';

const anchor = new Date(2026, 11, 10);
const now = new Date(2026, 11, 10, 11, 20);
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

/**
 * What a chip says in its tooltip, read the way a keyboard reader gets it: tab until the chip has focus and
 * wait for the tooltip to open. Tab, not `.focus()` or a hover — React Aria opens a tooltip on focus only when
 * the focus is keyboard visible, and a bare `.focus()` in jsdom left the modality at pointer, so the tooltip
 * never opened in CI. It used to be a native `title` attribute — the browser's own tooltip, square and foreign
 * next to every other surface in the system.
 */
const tooltipTextFor = async (trigger: Element | null | undefined) => {
  const user = userEvent.setup();
  const el = trigger as HTMLElement;
  for (let i = 0; i < 80 && document.activeElement !== el; i += 1) {
    await user.tab();
  }
  expect(document.activeElement).toBe(el);
  const tip = await screen.findByRole('tooltip', undefined, { timeout: 3000 });
  return tip.textContent;
};

const events: ScheduleEvent[] = [
  { id: 'a', title: 'Sopralluogo Querceta', start: at(7, 9), end: at(7, 10, 30), tone: 'info' },
  { id: 'b', title: 'Preventivo Rossi', start: at(8, 9), end: at(8, 11, 30), tone: 'success' },
  { id: 'c', title: 'Fattura 042/2026', start: at(8, 9), end: at(8, 10, 45), tone: 'info' },
  { id: 'd', title: 'Firma contratto', start: at(9, 9, 30), end: at(9, 10, 30), tone: 'success' },
  { id: 'e', title: 'Saldo acconto', start: at(9, 9), end: at(9, 10), tone: 'danger' },
  { id: 'f', title: 'DURC in scadenza', start: at(11, 0), end: at(12, 0), allDay: true, tone: 'warning' },
  { id: 'g', title: 'Ordine materiali', start: at(16, 9), end: at(16, 9, 45) },
  { id: 'h', title: 'Sollecito cliente', start: at(16, 12), end: at(16, 13), tone: 'warning' },
  { id: 'i', title: 'Rilievo in cantiere', start: at(16, 17), end: at(16, 17, 30), tone: 'info' },
];

function Surface({
  view = 'month' as const,
  weekDays,
  events: source = events,
}: {
  view?: 'day' | 'week' | 'month';
  weekDays?: number;
  events?: ScheduleEvent[];
}) {
  const schedule = useSchedule({
    events: source,
    defaultView: view,
    defaultAnchor: anchor,
    now,
    locale: 'it-IT',
    weekDays,
    labels: { today: 'Oggi', previous: 'Precedente', next: 'Successivo', day: 'Giorno', week: 'Settimana', month: 'Mese', more: '+{n} altri', allDay: 'Tutto il giorno' },
  });
  return (
    <Schedule schedule={schedule}>
      <ScheduleHeader>
        <ScheduleTitle />
        <ScheduleNav />
        <ScheduleViewSwitcher />
      </ScheduleHeader>
      <ScheduleAllDayRow />
      <ScheduleViews />
    </Schedule>
  );
}

describe('Schedule', () => {
  it('draws the month as whole weeks, from the Monday before to the Sunday after', () => {
    render(<Surface />);
    const cells = screen.getAllByRole('gridcell');
    // December 2026 starts on a Tuesday and ends on a Thursday: 5 rows of 7, not a ragged edge.
    expect(cells).toHaveLength(35);
    expect(cells[0]?.textContent).toContain('30');
    expect(cells.at(-1)?.textContent).toContain('3');
  });

  it('says how many events a day does not show', () => {
    render(<Surface />);
    // The 16th carries three events; two are drawn and the third becomes a count.
    expect(screen.getByText('+1 altri')).toBeTruthy();
  });

  it('titles the window in the locale it is given', () => {
    render(<Surface />);
    expect(screen.getByRole('heading').textContent).toBe('Dicembre 2026');
  });

  it('draws one column per day in the week, with an hour scale', () => {
    const { container } = render(<Surface view='week' />);
    expect(container.querySelectorAll('.rdk-schedule__col')).toHaveLength(7);
    // dayStart 7 → dayEnd 19 is twelve labels, and the grid's own height follows the same number.
    expect(container.querySelectorAll('.rdk-schedule__hours span')).toHaveLength(12);
  });

  it('splits two events that start at different times', () => {
    const { container } = render(<Surface view='week' />);
    const lanes = [...container.querySelectorAll('.rdk-schedule__event')].map((node) =>
      node.getAttribute('data-lane'),
    );
    expect(lanes).toContain('left');
    expect(lanes).toContain('right');
  });

  it('stacks two events that start at the same time, so the pane goes glass', () => {
    const { container } = render(<Surface view='week' />);
    const stacked = [...container.querySelectorAll('.rdk-schedule__event[data-lane="stack"]')];
    expect(stacked).toHaveLength(1);
    expect(stacked[0]?.textContent).toContain('Fattura 042/2026');
  });

  it('puts all-day events in their own row, not on the time grid', () => {
    const { container } = render(<Surface view='week' />);
    const allDay = container.querySelector('.rdk-schedule__allday');
    expect(allDay?.textContent).toContain('DURC in scadenza');
    const onGrid = [...container.querySelectorAll('.rdk-schedule__col .rdk-schedule__event')].map(
      (node) => node.textContent,
    );
    expect(onGrid.join(' ')).not.toContain('DURC');
  });

  it('does not put a time on an all-day event in the month grid', async () => {
    // The month branch had no `allDay` exclusion, so the same event read "00:00 DURC in scadenza" here and
    // "DURC in scadenza" in week view — one event, two stories, and the wrong one on the default view.
    const { container } = render(<Surface />);
    const chip = [...container.querySelectorAll('.rdk-schedule__chip')].find((node) =>
      node.textContent?.includes('DURC'),
    );
    expect(chip).toBeTruthy();
    expect(chip?.textContent).not.toMatch(/\d{2}:\d{2}/);
    expect(chip?.querySelector('.rdk-schedule__chip-time')).toBeNull();
    // The tooltip interpolated the same time, so it announced 00:00 as well.
    expect(await tooltipTextFor(chip)).toBe('DURC in scadenza');
  });

  it('still puts a time on a timed event in the month grid', () => {
    const { container } = render(<Surface />);
    const chip = [...container.querySelectorAll('.rdk-schedule__chip')].find((node) =>
      node.textContent?.includes('Sopralluogo'),
    );
    expect(chip?.querySelector('.rdk-schedule__chip-time')?.textContent).toMatch(/\d{2}:\d{2}/);
  });

  it('keeps a block inside the day it starts in, at its hour', () => {
    const { container } = render(<Surface view='week' />);
    const block = [...container.querySelectorAll('.rdk-schedule__event')].find((node) =>
      node.textContent?.includes('Sopralluogo'),
    );
    // 09:00 with dayStart 7 and 44px hours → two hours down.
    expect(block?.getAttribute('style')).toContain('top: 88px');
    // 90 minutes → 66px.
    expect(block?.getAttribute('style')).toContain('height: 66px');
  });

  it('switches view from the switcher', () => {
    const { container } = render(<Surface />);
    expect(container.querySelector('.rdk-schedule')?.getAttribute('data-view')).toBe('month');
    fireEvent.click(screen.getByRole('tab', { name: 'Settimana' }));
    expect(container.querySelector('.rdk-schedule')?.getAttribute('data-view')).toBe('week');
  });

  it('moves the window a month at a time', () => {
    render(<Surface />);
    fireEvent.click(screen.getByRole('button', { name: 'Successivo' }));
    expect(screen.getByRole('heading').textContent).toBe('Gennaio 2027');
    fireEvent.click(screen.getByRole('button', { name: 'Precedente' }));
    expect(screen.getByRole('heading').textContent).toBe('Dicembre 2026');
  });

  it('reads «today» from the same clock that draws the hour line', () => {
    const { container } = render(<Surface view='week' />);
    const today = [...container.querySelectorAll('.rdk-schedule__col[data-today]')];
    expect(today).toHaveLength(1);
    // `now` is pinned to 10 December 2026; the anchor is the same day.
    expect(container.querySelector('.rdk-schedule__col-head[data-today]')?.textContent).toContain('10');
    expect(container.querySelectorAll('.rdk-schedule__now')).toHaveLength(1);
  });

  it('collapses the week to the days that fit', () => {
    const { container } = render(<Surface view='week' weekDays={3} />);
    expect(container.querySelectorAll('.rdk-schedule__col')).toHaveLength(3);
  });

  it('marks the block the consumer selected, and unmarks it on a second click', () => {
    function Selectable() {
      const [selected, setSelected] = useState<string | null>(null);
      const schedule = useSchedule({
        events,
        defaultView: 'week',
        defaultAnchor: anchor,
        now,
        locale: 'it-IT',
        selectedId: selected,
        onSelect: setSelected,
      });
      return (
        <Schedule schedule={schedule}>
          <ScheduleViews />
        </Schedule>
      );
    }
    const { container } = render(<Selectable />);
    expect(container.querySelectorAll('.rdk-schedule__event[data-selected]')).toHaveLength(0);
    const block = container.querySelector('.rdk-schedule__event');
    fireEvent.click(block!);
    expect(container.querySelectorAll('.rdk-schedule__event[data-selected]')).toHaveLength(1);
    fireEvent.click(block!);
    expect(container.querySelectorAll('.rdk-schedule__event[data-selected]')).toHaveLength(0);
  });
});

/**
 * `meta` is drawn by the block and omitted by a chip on purpose: a month cell holds two or three single-line
 * chips, so a second line would cost the cell a chip. The chip carries the value in its tooltip instead —
 * the system's own Tooltip, not the browser's native `title` attribute.
 * These fixtures keep one event of each shape — timed with meta, timed without, all-day with — on one month.
 */
const metaEvents: ScheduleEvent[] = [
  {
    id: 'm1',
    title: 'Sopralluogo Querceta',
    start: at(7, 9),
    end: at(7, 10, 30),
    tone: 'info',
    meta: 'via Aurelia 18',
  },
  { id: 'm2', title: 'Fattura 042/2026', start: at(7, 9), end: at(7, 10, 45), tone: 'info' },
  {
    id: 'm3',
    title: 'DURC in scadenza',
    start: at(11, 0),
    end: at(12, 0),
    allDay: true,
    tone: 'warning',
    meta: 'scade il 15/12',
  },
];

const chipFor = (container: HTMLElement, text: string) =>
  [...container.querySelectorAll('.rdk-schedule__chip')].find((node) => node.textContent?.includes(text));

describe('Schedule chips and meta', () => {
  it('keeps meta out of a timed month chip and puts it in the tooltip', async () => {
    const { container } = render(<Surface events={metaEvents} />);
    const chip = chipFor(container, 'Sopralluogo');
    expect(chip).toBeTruthy();
    // The line is the dot, the time and the title — the label itself never carries the meta.
    expect(chip?.querySelector('.rdk-schedule__chip-label')?.textContent).toBe('Sopralluogo Querceta');
    expect(chip?.textContent).not.toContain('via Aurelia 18');
    expect(chip?.querySelector('.rdk-schedule__event-meta')).toBeNull();
    // Dot, time, label: three children, the same three the chip had before the tooltip. No second line.
    expect(chip?.children).toHaveLength(3);
    // A button, so the tooltip has something to hang off — and no native title to draw the browser's own.
    expect(chip?.tagName).toBe('BUTTON');
    expect(chip?.hasAttribute('title')).toBe(false);
    // …and the value is one hover away: title, the time the chip draws, then the meta.
    expect(await tooltipTextFor(chip)).toBe('Sopralluogo Querceta · 09:00 · via Aurelia 18');
  });

  it('gives a month all-day chip the title and the meta, and no second line', async () => {
    const { container } = render(<Surface events={metaEvents} />);
    const chip = chipFor(container, 'DURC');
    expect(chip).toBeTruthy();
    expect(chip?.querySelector('.rdk-schedule__chip-label')?.textContent).toBe('DURC in scadenza');
    expect(chip?.textContent).not.toContain('scade il 15/12');
    expect(chip?.querySelector('.rdk-schedule__chip-time')).toBeNull();
    // Dot and label, and nothing else: the meta did not become a third child.
    expect(chip?.children).toHaveLength(2);
    // No time on an all-day chip, so the tooltip is exactly `title · meta`.
    expect(await tooltipTextFor(chip)).toBe('DURC in scadenza · scade il 15/12');
  });

  it('gives an all-day row chip the title and the meta in its tooltip', async () => {
    const { container } = render(<Surface view='week' events={metaEvents} />);
    const chip = chipFor(container, 'DURC');
    expect(chip?.className).toContain('rdk-schedule__chip--allday');
    expect(chip?.querySelector('.rdk-schedule__chip-label')?.textContent).toBe('DURC in scadenza');
    expect(await tooltipTextFor(chip)).toBe('DURC in scadenza · scade il 15/12');
  });

  it('tooltips the title alone on a chip whose event has no meta, with no dangling separator', async () => {
    const { container } = render(<Surface events={metaEvents} />);
    const chip = chipFor(container, 'Fattura');
    expect(chip?.querySelector('.rdk-schedule__chip-label')?.textContent).toBe('Fattura 042/2026');
    expect(await tooltipTextFor(chip)).toBe('Fattura 042/2026 · 09:00');
  });

  it('drops a non-text meta from the tooltip instead of announcing an object', async () => {
    // `meta` is a ReactNode; the tooltip carries text, so an element stays with the block.
    const elementMeta: ScheduleEvent[] = [
      { id: 'x', title: 'Rilievo in cantiere', start: at(7, 9), end: at(7, 10), meta: <span>Forte dei Marmi</span> },
    ];
    const { container } = render(<Surface events={elementMeta} />);
    const chip = chipFor(container, 'Rilievo');
    const text = await tooltipTextFor(chip);
    expect(text).toBe('Rilievo in cantiere · 09:00');
    expect(text).not.toContain('object');
  });

  it('still draws meta as the block second line, which is why the type keeps it', () => {
    const { container } = render(<Surface view='week' events={metaEvents} />);
    const block = [...container.querySelectorAll('.rdk-schedule__event')].find((node) =>
      node.textContent?.includes('Sopralluogo'),
    );
    expect(block?.querySelector('.rdk-schedule__event-meta')?.textContent).toBe('09:00 · via Aurelia 18');
  });
});
