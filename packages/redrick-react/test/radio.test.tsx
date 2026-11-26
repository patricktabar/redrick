import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Radio, RadioGroup } from '../src/components/radio/radio.tsx';

describe('Radio', () => {
  it('renders a labelled radio', () => {
    render(
      <RadioGroup aria-label='Plan'>
        <Radio value='monthly'>Monthly</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole('radio', { name: 'Monthly' })).not.toBeChecked();
  });

  it('selects on click and reports the value', async () => {
    const onChange = vi.fn();
    render(
      <RadioGroup
        aria-label='Plan'
        onChange={onChange}
      >
        <Radio value='monthly'>Monthly</Radio>
        <Radio value='yearly'>Yearly</Radio>
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Yearly' }));
    expect(onChange).toHaveBeenCalledWith('yearly');
    expect(screen.getByRole('radio', { name: 'Yearly' })).toBeChecked();
  });

  it('keeps a single selection in the group', async () => {
    render(
      <RadioGroup
        aria-label='Plan'
        defaultValue='monthly'
      >
        <Radio value='monthly'>Monthly</Radio>
        <Radio value='yearly'>Yearly</Radio>
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Yearly' }));
    expect(screen.getByRole('radio', { name: 'Monthly' })).not.toBeChecked();
    expect(screen.getAllByRole('radio').filter((r) => (r as HTMLInputElement).checked)).toHaveLength(1);
  });

  it('respects isDisabled on the group', async () => {
    const onChange = vi.fn();
    render(
      <RadioGroup
        aria-label='Plan'
        isDisabled
        onChange={onChange}
      >
        <Radio value='monthly'>Monthly</Radio>
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Monthly' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
