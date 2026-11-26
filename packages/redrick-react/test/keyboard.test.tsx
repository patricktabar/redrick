import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Keyboard } from '../src/components/keyboard/keyboard.tsx';

describe('Keyboard', () => {
  it('renders the key text', () => {
    render(<Keyboard>K</Keyboard>);
    expect(screen.getByText('K')).toHaveClass('rdk-kbd');
  });

  it('renders a whole shortcut in one keycap', () => {
    render(<Keyboard>⌘ K</Keyboard>);
    expect(document.querySelector('.rdk-kbd')?.textContent).toBe('⌘ K');
  });

  it('publishes size', () => {
    render(<Keyboard size='sm'>Esc</Keyboard>);
    expect(document.querySelector('.rdk-kbd')).toHaveAttribute('data-size', 'sm');
  });
});
