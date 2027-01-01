import { parseDate } from '@internationalized/date';
import { DateField } from '@patricktabar/redrick-react/date-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Pickers/DateField', component: DateField.Root } satisfies Meta<typeof DateField.Root>;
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

/** Pill and glass on a date field floating over content. */
export const ShapeAndSurface: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh', padding: 'var(--rdk-space-400)', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridAutoRows: '1fr',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-400)',
        }}
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            style={{
              borderRadius: 'var(--rdk-radius-sm)',
              background: index % 2 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
            }}
          />
        ))}
      </div>
      <div style={{ position: 'relative', maxWidth: 240 }}>
        <DateField.Root
          shape='pill'
          surface='glass'
          defaultValue={parseDate('2026-05-12')}
        >
          <DateField.Label>Due date</DateField.Label>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        </DateField.Root>
      </div>
    </div>
  ),
};
