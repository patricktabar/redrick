import { parseDate } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DateField } from '../src/components/date-field/date-field.tsx';

describe('DateField', () => {
  it('renders a labelled group of date segments', () => {
    render(
      <DateField.Root>
        <DateField.Label>Due date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
      </DateField.Root>,
    );
    expect(screen.getByText('Due date')).toHaveClass('rdk-date__label');
    expect(document.querySelectorAll('.rdk-date__segment').length).toBeGreaterThanOrEqual(3);
  });

  it('renders the formatted value for a default date', () => {
    render(
      <DateField.Root defaultValue={parseDate('2026-05-12')}>
        <DateField.Label>Due date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
      </DateField.Root>,
    );
    expect(document.body.textContent).toContain('2026');
    expect(document.body.textContent).toContain('12');
  });

  it('shows the error when invalid', () => {
    render(
      <DateField.Root isInvalid>
        <DateField.Label>Due date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Error>Pick a date in the future.</DateField.Error>
      </DateField.Root>,
    );
    expect(screen.getByText('Pick a date in the future.')).toHaveClass('rdk-date__error');
  });
});
