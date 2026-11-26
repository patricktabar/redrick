import { parseTime } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TimeField } from '../src/components/time-field/time-field.tsx';

describe('TimeField', () => {
  it('renders a labelled time input', () => {
    render(
      <TimeField.Root>
        <TimeField.Label>Start time</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>,
    );
    expect(screen.getByText('Start time')).toHaveClass('rdk-date__label');
    expect(screen.getAllByRole('spinbutton').length).toBeGreaterThanOrEqual(2);
  });

  it('renders a default time with its segments', () => {
    render(
      <TimeField.Root defaultValue={parseTime('09:30')}>
        <TimeField.Label>Start time</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>,
    );
    // Formatting follows the runtime locale (12-hour here), so assert the segments, not a string.
    const segments = screen.getAllByRole('spinbutton').map((s) => s.textContent?.trim());
    expect(segments).toContain('9');
    expect(segments).toContain('30');
  });
});
