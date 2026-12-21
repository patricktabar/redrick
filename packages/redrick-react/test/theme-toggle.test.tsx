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

  it('renders the shipped glyph and words when no override is passed', () => {
    localStorage.setItem(KEY, 'dark');
    const { container } = render(<ThemeToggle storageKey={KEY} />);
    const button = container.querySelector('button')!;

    // The intent of this test is "no wrapper and no consumer-supplied extra", not a byte-for-byte snapshot: a pinned
    // HTML string fails on every additive attribute the system ships (it broke the moment `data-rdk-focus` landed), so it
    // asserts the structure the props would have changed.
    expect(button.getAttribute('data-rdk-part')).toBe('theme-toggle');
    expect(button.getAttribute('data-state')).toBe('dark');
    expect(button.getAttribute('data-size')).toBe('md');
    expect(button.getAttribute('aria-label')).toBe('Dark. Follow the system');

    const children = [...button.children];
    expect(children).toHaveLength(2);
    expect(children[0]!.tagName.toLowerCase()).toBe('svg');
    expect(children[0]!.getAttribute('data-rdk-part')).toBe('theme-toggle__icon');
    expect(children[1]!.tagName.toLowerCase()).toBe('span');
    expect(children[1]!.textContent).toBe('Dark');
  });

  it('replaces one glyph and one word, and keeps the shipped ones for the other states', () => {
    localStorage.setItem(KEY, 'dark');
    const { container } = render(
      <ThemeToggle
        storageKey={KEY}
        labels={{ dark: 'Notte' }}
        icons={{ dark: <svg data-testid='custom-dark' /> }}
      />,
    );
    const button = container.querySelector('button')!;

    expect(screen.getByTestId('custom-dark')).toBeVisible();
    expect(button).toHaveAccessibleName('Notte. Follow the system');
    expect(container.querySelector('.rdk-theme-toggle__label')).toHaveTextContent('Notte');

    // dark → system: the state nobody overrode still draws the built-in glyph.
    fireEvent.click(button);
    expect(screen.queryByTestId('custom-dark')).toBeNull();
    expect(container.querySelector('svg.rdk-theme-toggle__icon')).not.toBeNull();
    expect(button).toHaveAccessibleName('System. Switch to light');
  });

  it('keeps every default when the overrides are empty', () => {
    localStorage.setItem(KEY, 'light');
    render(
      <ThemeToggle
        storageKey={KEY}
        labels={{}}
        icons={{}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Light. Switch to dark' })).toBeVisible();
  });
});
