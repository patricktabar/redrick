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
} from '@patricktabar/redrick-react/schedule';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

/** The labels are the consumer's: the component ships English defaults and nothing else. */
const labels = {
  today: 'Oggi',
  previous: 'Periodo precedente',
  next: 'Periodo successivo',
  day: 'Giorno',
  week: 'Settimana',
  month: 'Mese',
  more: '+{n} altri',
  allDay: 'Tutto il giorno',
};

/** A week of December 2026, anchored on the 10th so the "today" ring lands inside the window. */
const anchor = new Date(2026, 11, 10);
const now = new Date(2026, 11, 10, 11, 20);

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

const events: ScheduleEvent[] = [
  {
    id: 'sopralluogo',
    title: 'Sopralluogo Querceta',
    start: at(7, 9),
    end: at(7, 10, 30),
    tone: 'info',
    meta: 'via Aurelia 18',
  },
  // The 8th carries both shapes in one month cell: `Preventivo Rossi` has a `meta`, `Fattura 042/2026` does not,
  // and the two chips read the same height. The meta is in the tooltip — the block on the week view draws it.
  {
    id: 'preventivo',
    title: 'Preventivo Rossi',
    start: at(8, 9),
    end: at(8, 11, 30),
    tone: 'success',
    meta: 'rev. 2',
  },
  {
    id: 'fattura',
    title: 'Fattura 042/2026',
    start: at(8, 9),
    end: at(8, 10, 45),
    tone: 'info',
  },
  { id: 'durc', title: 'DURC in scadenza', start: at(10, 0), end: at(11, 0), allDay: true, tone: 'warning' },
  {
    id: 'rilievo',
    title: 'Rilievo in cantiere',
    start: at(10, 11, 20),
    end: at(10, 13, 20),
    tone: 'info',
    meta: 'Forte dei Marmi',
  },
  {
    id: 'formazione',
    title: 'Formazione sicurezza',
    start: at(12, 0),
    end: at(13, 0),
    allDay: true,
    meta: 'sede di Viareggio',
  },
  { id: 'saldo', title: 'Saldo acconto', start: at(15, 15), end: at(15, 15, 30), tone: 'danger' },
  { id: 'ordine', title: 'Ordine materiali', start: at(16, 9), end: at(16, 9, 45) },
  { id: 'firma', title: 'Firma contratto', start: at(16, 12), end: at(16, 13), tone: 'success' },
  { id: 'sollecito', title: 'Sollecito cliente', start: at(16, 17), end: at(16, 17, 30), tone: 'warning' },
];

/**
 * No `component` on the meta: `Schedule` requires the hook's answer, and every story builds its own
 * surface, so binding the meta to those props would only describe a component no story renders.
 */
const meta = {
  title: 'Pickers/Schedule',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Surface({ view, hourHeight }: { view?: 'day' | 'week' | 'month'; hourHeight?: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const schedule = useSchedule({
    events,
    defaultView: view ?? 'month',
    defaultAnchor: anchor,
    now,
    locale: 'it-IT',
    labels,
    hourHeight,
    selectedId: selected,
    onSelect: setSelected,
  });

  return (
    <Schedule schedule={schedule}>
      <ScheduleHeader>
        <ScheduleTitle />
        <ScheduleNav />
        <ScheduleViewSwitcher />
      </ScheduleHeader>
      <ScheduleViews />
    </Schedule>
  );
}

/**
 * The month. The 8th carries `Preventivo Rossi` (with `meta`) beside `Fattura 042/2026` (without) in one cell:
 * both chips are one line and the same height, because a chip never draws `meta` — hover either one and the
 * tooltip carries `title · meta`. `Formazione sicurezza`, all-day on the 12th, does the same.
 */
export const Playground: Story = {
  render: () => <Surface />,
};

export const Week: Story = {
  render: () => <Surface view='week' />,
};

export const Day: Story = {
  render: () => <Surface view='day' />,
};

/** The same surface on a phone: three days, because seven columns of 46px are not a week. */
function NarrowSurface() {
  const schedule = useSchedule({
    events,
    defaultView: 'week',
    defaultAnchor: anchor,
    now,
    locale: 'it-IT',
    labels,
    weekDays: 3,
  });
  return (
    <div style={{ maxInlineSize: 390 }}>
      <Schedule schedule={schedule}>
        <ScheduleHeader>
          <ScheduleTitle />
          <ScheduleNav />
          <ScheduleViewSwitcher />
        </ScheduleHeader>
        <ScheduleViews />
      </Schedule>
    </div>
  );
}

export const WeekNarrow: Story = {
  render: () => <NarrowSurface />,
};

/** Every hour, twice the scale: the hook owns the number, the grid follows it. */
export const Dense: Story = {
  render: () => <Surface view='week' hourHeight={72} />,
};

/** All-day events get a row of their own, hatched, above the time grid. */
function AllDaySurface() {
  const schedule = useSchedule({
    events,
    defaultView: 'week',
    defaultAnchor: anchor,
    now,
    locale: 'it-IT',
    labels,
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

export const AllDay: Story = {
  render: () => <AllDaySurface />,
};
