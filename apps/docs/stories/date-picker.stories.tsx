import { parseDate } from '@internationalized/date';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import { DatePicker } from '@patricktabar/redrick-react/date-picker';
import { today, getLocalTimeZone } from '@internationalized/date';
import type { DateValue } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/DatePicker', component: DatePicker.Root } satisfies Meta<typeof DatePicker.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const Picker = (props: { defaultValue?: DateValue; isDisabled?: boolean }) => (
  <div style={{ maxWidth: 240 }}>
    <DatePicker.Root {...props}>
      <DatePicker.Label>Due date</DatePicker.Label>
      <DatePicker.Group>
        <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
        <DatePicker.Button aria-label='Open calendar' />
      </DatePicker.Group>
      <DatePicker.Popover>
        <Calendar.Root>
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
      </DatePicker.Popover>
    </DatePicker.Root>
  </div>
);

export const Playground: Story = { render: () => <Picker defaultValue={parseDate('2026-05-12')} /> };
export const Empty: Story = { render: () => <Picker /> };
export const Disabled: Story = {
  render: () => (
    <Picker
      isDisabled
      defaultValue={parseDate('2026-05-12')}
    />
  ),
};

/** Presets: the dates people pick every day, one click away from the calendar. */
export const Presets: Story = {
  render: () => {
    const now = today(getLocalTimeZone());
    return (
      <div style={{ maxWidth: 300 }}>
        <DatePicker.Root
          aria-label='Renewal date'
          presets={[
            { label: 'Today', value: now },
            { label: 'In 30 days', value: now.add({ days: 30 }) },
            { label: 'End of quarter', value: now.add({ months: 3 }) },
          ]}
        >
          <DatePicker.Label>Renewal date</DatePicker.Label>
          <DatePicker.Group>
            <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
            <DatePicker.Button>
              <span className='rdk-visually-hidden'>Open calendar</span>
            </DatePicker.Button>
          </DatePicker.Group>
          <DatePicker.Popover>
            <DatePicker.Presets />
            <Calendar.Root>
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
          </DatePicker.Popover>
        </DatePicker.Root>
      </div>
    );
  },
};

/** A picker with a date in it and the promise the date carries. */
function DatePickerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 280 }}>
      <DatePicker.Root defaultValue={parseDate('2026-12-18')}>
        <DatePicker.Label>{copy.visit.label}</DatePicker.Label>
        <DatePicker.Group>
          <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
          <DatePicker.Button aria-label={copy.calendar.open} />
        </DatePicker.Group>
      </DatePicker.Root>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.visit.hint}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <DatePickerRealContent /> };
