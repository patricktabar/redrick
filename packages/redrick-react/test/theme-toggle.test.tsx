import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../src/components/theme-toggle/theme-toggle.tsx';

/**
 * The three-state control. It owns the cycle and the announcement; the test pins both, because a toggle that
 * cycles in a different order per consumer is not a system property.
 */
const KEY = 'franco.theme.scheme';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    media: query,
  }));
});

describe('ThemeToggle', () => {
  it('cycles light → dark → system → light and persists each step', () => {
    const { container } = render(<ThemeToggle storageKey={KEY} />);
    const button = container.querySelector('button')!;

    // starts on system (nothing stored)
    expect(button).toHaveAttribute('data-state', 'system');
    fireEvent.click(button);
    expect(button).toHaveAttribute('data-state', 'light');
    expect(localStorage.getItem(KEY)).toBe('light');

    fireEvent.click(button);
    expect(button).toHaveAttribute('data-state', 'dark');
    fireEvent.click(button);
    expect(button).toHaveAttribute('data-state', 'system');
    expect(localStorage.getItem(KEY)).toBe('system');
  });

  it('announces the current state and the next action', () => {
    localStorage.setItem(KEY, 'dark');
    render(<ThemeToggle storageKey={KEY} />);
    expect(screen.getByRole('button', { name: 'Dark. Follow the system' })).toBeVisible();
  });

  it('speaks the language the consumer passes', () => {
    localStorage.setItem(KEY, 'light');
    render(
      <ThemeToggle
        storageKey={KEY}
        labels={{
          light: 'Chiaro',
          dark: 'Scuro',
          system: 'Sistema',
          nextLight: 'Passa a chiaro',
          nextDark: 'Passa a scuro',
          nextSystem: 'Segui il sistema',
        }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Chiaro. Passa a scuro' })).toBeVisible();
  });
});
