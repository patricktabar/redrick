import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ToggleButton, ToggleButtonGroup } from '../src/components/toggle-button/toggle-button.tsx';

describe('ToggleButton', () => {
  it('is a button with aria-pressed', () => {
    render(<ToggleButton>Bold</ToggleButton>);
    const el = screen.getByRole('button', { name: 'Bold' });
    expect(el).toHaveAttribute('aria-pressed', 'false');
    expect(el).toHaveAttribute('data-emphasis', 'outline');
  });

  it('toggles and reports the value', async () => {
    const onChange = vi.fn();
    render(<ToggleButton onChange={onChange}>Bold</ToggleButton>);
    const el = screen.getByRole('button', { name: 'Bold' });
    await userEvent.click(el);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(el).toHaveAttribute('aria-pressed', 'true');
    expect(el).toHaveAttribute('data-selected');
  });

  it('single-select groups expose radio semantics', async () => {
    render(
      <ToggleButtonGroup
        selectionMode='single'
        aria-label='Alignment'
        defaultSelectedKeys={['left']}
      >
        <ToggleButton id='left'>Left</ToggleButton>
        <ToggleButton id='center'>Center</ToggleButton>
      </ToggleButtonGroup>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Alignment' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Center' }));
    expect(screen.getByRole('radio', { name: 'Center' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Left' })).toHaveAttribute('aria-checked', 'false');
  });

  it('multi-select groups keep button semantics', () => {
    render(
      <ToggleButtonGroup
        selectionMode='multiple'
        aria-label='Formatting'
      >
        <ToggleButton id='b'>Bold</ToggleButton>
        <ToggleButton id='i'>Italic</ToggleButton>
      </ToggleButtonGroup>,
    );
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false');
  });
});
