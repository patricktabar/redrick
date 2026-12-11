import { parseDate } from '@internationalized/date';
import { DateField } from '@patricktabar/redrick-react/date-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/DateField', component: DateField.Root } satisfies Meta<typeof DateField.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 240 }}>
      <DateField.Root defaultValue={parseDate('2026-05-12')}>
        <DateField.Label>Due date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
      </DateField.Root>
    </div>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <div style={{ maxWidth: 240 }}>
      <DateField.Root>
        <DateField.Label>Start date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Description>Local time, no time zone.</DateField.Description>
      </DateField.Root>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={{ maxWidth: 240 }}>
      <DateField.Root isInvalid>
        <DateField.Label>Due date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Error>Pick a date in the future.</DateField.Error>
      </DateField.Root>
    </div>
  ),
};

/** A survey date with the promise attached to it. */
function DateFieldRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 360 }}>
      <DateField.Root defaultValue={parseDate('2026-12-18')}>
        <DateField.Label>{copy.visit.label}</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Description>{copy.visit.hint}</DateField.Description>
      </DateField.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <DateFieldRealContent /> };
