import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, CheckboxGroup } from '../src/components/checkbox/checkbox.tsx';

describe('Checkbox', () => {
  it('renders a labelled checkbox', () => {
    render(<Checkbox>Accept terms</Checkbox>);
    const el = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(el.tagName).toBe('INPUT');
    expect(el).not.toBeChecked();
    expect(el.closest('label')).toHaveClass('rdk-checkbox');
  });

  it('toggles and reports the value', async () => {
    const onChange = vi.fn();
    render(<Checkbox onChange={onChange}>Daily digest</Checkbox>);
    const el = screen.getByRole('checkbox', { name: 'Daily digest' });
    await userEvent.click(el);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(el).toBeChecked();
    expect(el.closest('label')).toHaveAttribute('data-selected');
  });

  it('supports the indeterminate state', () => {
    render(<Checkbox isIndeterminate>Some selected</Checkbox>);
    const el = screen.getByRole('checkbox', { name: 'Some selected' }) as HTMLInputElement;
    expect(el.indeterminate).toBe(true);
    expect(el.closest('label')).toHaveAttribute('data-indeterminate');
  });

  it('groups checkboxes with a group label', () => {
    render(
      <CheckboxGroup aria-label='Channels'>
        <Checkbox>Email</Checkbox>
        <Checkbox>SMS</Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole('group', { name: 'Channels' })).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('respects isDisabled', async () => {
    const onChange = vi.fn();
    render(
      <Checkbox
        isDisabled
        onChange={onChange}
      >
        Off
      </Checkbox>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Off' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
