import { parseDate } from '@internationalized/date';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import type { DateValue } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Pickers/Calendar', component: Calendar.Root } satisfies Meta<typeof Calendar.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const Full = (props: { defaultValue?: DateValue; isDisabled?: boolean }) => (
  <Calendar.Root
    aria-label='Due date'
    {...props}
  >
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
  </Calendar.Root>
);

export const Playground: Story = { render: () => <Full defaultValue={parseDate('2026-05-12')} /> };

export const Disabled: Story = {
  render: () => (
    <Full
      isDisabled
      defaultValue={parseDate('2026-05-12')}
    />
  ),
};

/** A month with a real appointment in it, and the sentence that says what the day is. */
function CalendarRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <Calendar.Root
        aria-label={copy.visit.label}
        defaultValue={parseDate('2026-12-18')}
      >
        <Calendar.Header>
          <Calendar.NavButton
            direction='previous'
            aria-label={copy.calendar.previous}
          />
          <Calendar.Heading />
          <Calendar.NavButton
            direction='next'
            aria-label={copy.calendar.next}
          />
        </Calendar.Header>
        <Calendar.Grid>
          <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
          <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Root>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.schedule.note}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <CalendarRealContent /> };

/** The site's card: the component alone, sized for the card stage — no page, no notes, nothing to crop. */
export const Card: Story = {
  render: () => <Full defaultValue={parseDate('2026-05-12')} />,
};
