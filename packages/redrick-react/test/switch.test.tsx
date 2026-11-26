import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from '../src/components/switch/switch.tsx';

describe('Switch', () => {
  it('renders a labelled switch (RAC renders a native input inside the label)', () => {
    render(<Switch>Notifications</Switch>);
    const el = screen.getByRole('switch', { name: 'Notifications' });
    expect(el.tagName).toBe('INPUT');
    expect(el).not.toBeChecked();
    expect(el.closest('label')).toHaveClass('rdk-switch');
  });

  it('toggles on click and reports the value', async () => {
    const onChange = vi.fn();
    render(<Switch onChange={onChange}>Notifications</Switch>);
    const el = screen.getByRole('switch', { name: 'Notifications' });
    await userEvent.click(el);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(el).toBeChecked();
    expect(el.closest('label')).toHaveAttribute('data-selected');
  });

  it('respects isDisabled', async () => {
    const onChange = vi.fn();
    render(
      <Switch
        isDisabled
        onChange={onChange}
      >
        Off
      </Switch>,
    );
    await userEvent.click(screen.getByRole('switch', { name: 'Off' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('publishes size on the label wrapper', () => {
    render(<Switch size='sm'>Small</Switch>);
    expect(screen.getByRole('switch', { name: 'Small' }).closest('label')).toHaveAttribute('data-size', 'sm');
  });
});
