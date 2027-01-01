import { parseTime } from '@internationalized/date';
import { TimeField } from '@patricktabar/redrick-react/time-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Pickers/TimeField', component: TimeField.Root } satisfies Meta<typeof TimeField.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 200 }}>
      <TimeField.Root defaultValue={parseTime('09:30')}>
        <TimeField.Label>Start time</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>
    </div>
  ),
};

export const WithSeconds: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      <TimeField.Root
        granularity='second'
        defaultValue={parseTime('09:30:15')}
      >
        <TimeField.Label>Starts at</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>
    </div>
  ),
};

/** The access time, with the sentence that explains why it matters. */
function TimeFieldRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 320 }}>
      <TimeField.Root defaultValue={parseTime('08:30')}>
        <TimeField.Label>{copy.time.label}</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        <TimeField.Description>{copy.time.hint}</TimeField.Description>
      </TimeField.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <TimeFieldRealContent /> };

/** Pill and glass on a time field floating over content. */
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
        <TimeField.Root
          shape='pill'
          surface='glass'
          defaultValue={parseTime('09:30')}
        >
          <TimeField.Label>Start time</TimeField.Label>
          <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        </TimeField.Root>
      </div>
    </div>
  ),
};
