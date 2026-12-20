import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../src/components/theme-toggle/theme-toggle.tsx';

/**
 * The three-state control. It owns the cycle and the announcement; the test pins both, because a toggle that
 * cycles in a different order per consumer is not a system property.
 */
const KEY = 'franco.theme.scheme';

/**
 * The shipped render, pinned markup and all. `icons` and `labels` are additive: a consumer who passes neither
 * must get exactly this — no wrapper span, no extra attributes — or the props were not optional.
 */
const SHIPPED_DARK = `<button data-rdk-part="theme-toggle" data-state="dark" data-size="md" class="rdk-theme-toggle" data-rac="" type="button" tabindex="0" data-react-aria-pressable="true" aria-label="Dark. Follow the system" id="ID"><svg class="rdk-theme-toggle__icon" data-rdk-part="theme-toggle__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7142857142857142" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8A6 6 0 1 1 8 2A4.243 4.243 0 0 0 14 8Z"></path></svg><span class="rdk-theme-toggle__label" data-rdk-part="theme-toggle__label">Dark</span></button>`;

/** React's aria ids count up per document; everything else in the markup is ours. */
const withoutId = (html: string) => html.replace(/id="react-aria-[^"]*"/, 'id="ID"');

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
    expect(withoutId(container.innerHTML)).toBe(SHIPPED_DARK);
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
