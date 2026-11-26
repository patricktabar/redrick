import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from '../src/components/select/select.tsx';

const renderSelect = (onChange?: (k: unknown) => void) =>
  render(
    <Select.Root
      aria-label='Plan'
      onChange={onChange}
    >
      <Select.Label>Plan</Select.Label>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Popover>
        <Select.List>
          <Select.Item id='solo'>Solo</Select.Item>
          <Select.Item id='team'>Team</Select.Item>
          <Select.Item id='enterprise'>Enterprise</Select.Item>
        </Select.List>
      </Select.Popover>
    </Select.Root>,
  );

describe('Select', () => {
  it('renders a labelled select trigger', () => {
    renderSelect();
    const trigger = screen.getByRole('button', { name: /Plan/ });
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('opens the listbox and lists every option', async () => {
    renderSelect();
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    const list = await screen.findByRole('listbox');
    expect(list).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('selects an option and reports the key', async () => {
    const onChange = vi.fn();
    renderSelect(onChange);
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    await userEvent.click(await screen.findByRole('option', { name: 'Team' }));
    expect(onChange).toHaveBeenCalledWith('team');
    expect(screen.getByRole('button', { name: /Team/ })).toBeInTheDocument();
  });

  it('shows the selected value in the trigger', async () => {
    renderSelect();
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    await userEvent.click(await screen.findByRole('option', { name: 'Enterprise' }));
    expect(screen.getByRole('button', { name: /Enterprise/ })).toBeInTheDocument();
  });
});
