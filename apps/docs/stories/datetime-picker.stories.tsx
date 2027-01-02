import { parseDateTime, type DateValue } from '@internationalized/date';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import { DateTimePicker } from '@patricktabar/redrick-react/datetime-picker';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Pickers/DateTimePicker',
  component: DateTimePicker.Root,
  args: { selectionMode: 'single' },
} satisfies Meta<typeof DateTimePicker.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const SinglePicker = (props: {
  defaultValue?: DateValue;
  granularity?: 'hour' | 'minute' | 'second';
  hourCycle?: 12 | 24;
  isInvalid?: boolean;
  isDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) => (
  <div style={{ maxWidth: 280 }}>
    <DateTimePicker.Root
      {...props}
      selectionMode='single'
    >
      <DateTimePicker.Label>Starts at</DateTimePicker.Label>
      <DateTimePicker.Group>
        <DateTimePicker.Input>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.Input>
        <DateTimePicker.Button aria-label='Open calendar' />
      </DateTimePicker.Group>
      <DateTimePicker.Description>Local time.</DateTimePicker.Description>
      <DateTimePicker.Error>Pick a time in the future.</DateTimePicker.Error>
      <DateTimePicker.Popover>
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
      </DateTimePicker.Popover>
    </DateTimePicker.Root>
  </div>
);

const RangePicker = (props: {
  defaultValue?: { start: DateValue; end: DateValue };
  granularity?: 'hour' | 'minute' | 'second';
  hourCycle?: 12 | 24;
  isDisabled?: boolean;
}) => (
  <div style={{ maxWidth: 440 }}>
    <DateTimePicker.Root
      {...props}
      selectionMode='range'
    >
      <DateTimePicker.Label>Window</DateTimePicker.Label>
      <DateTimePicker.Group>
        <DateTimePicker.StartInput>
          {(segment) => <DateTimePicker.Segment segment={segment} />}
        </DateTimePicker.StartInput>
        <DateTimePicker.Separator />
        <DateTimePicker.EndInput>
          {(segment) => <DateTimePicker.Segment segment={segment} />}
        </DateTimePicker.EndInput>
        <DateTimePicker.Button aria-label='Open calendar' />
      </DateTimePicker.Group>
      <DateTimePicker.Popover>
        <RangeCalendar.Root>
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
        </RangeCalendar.Root>
      </DateTimePicker.Popover>
    </DateTimePicker.Root>
  </div>
);

export const Playground: Story = {
  render: () => <SinglePicker defaultValue={parseDateTime('2026-05-12T09:30')} />,
};

export const Range: Story = {
  render: () => (
    <RangePicker
      defaultValue={{
        start: parseDateTime('2026-05-10T09:00'),
        end: parseDateTime('2026-05-14T17:30'),
      }}
    />
  ),
};

export const TwelveHour: Story = {
  render: () => (
    <SinglePicker
      hourCycle={12}
      defaultValue={parseDateTime('2026-05-12T21:30')}
    />
  ),
};

export const WithSeconds: Story = {
  render: () => (
    <SinglePicker
      hourCycle={24}
      granularity='second'
      defaultValue={parseDateTime('2026-05-12T09:30:15')}
    />
  ),
};

export const Empty: Story = { render: () => <SinglePicker /> };

export const Invalid: Story = {
  render: () => (
    <SinglePicker
      isInvalid
      defaultValue={parseDateTime('2026-05-12T09:30')}
    />
  ),
};

export const Disabled: Story = {
  render: () => (
    <SinglePicker
      isDisabled
      defaultValue={parseDateTime('2026-05-12T09:30')}
    />
  ),
};

/** A survey slot with the sentence that explains the arrival window. */
function DateTimePickerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 320 }}>
      <DateTimePicker.Root
        selectionMode='single'
        defaultValue={parseDateTime('2026-12-18T09:30')}
      >
        <DateTimePicker.Label>{copy.visit.label}</DateTimePicker.Label>
        <DateTimePicker.Group>
          <DateTimePicker.Input>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.Input>
          <DateTimePicker.Button aria-label={copy.calendar.open} />
        </DateTimePicker.Group>
        <DateTimePicker.Description>{copy.visit.hint}</DateTimePicker.Description>
      </DateTimePicker.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <DateTimePickerRealContent /> };
