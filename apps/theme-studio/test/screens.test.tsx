import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeStudio } from '../src/studio.tsx';
import { ScreenPreview } from '../src/screens.tsx';

class StubResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  globalThis.ResizeObserver = StubResizeObserver as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
});

describe('composition preview screens', () => {
  it('renders the operational dashboard archetype from the shared package', () => {
    render(
      <ScreenPreview
        screen='dashboard'
        state='ready'
      />,
    );
    expect(screen.getByRole('heading', { name: 'Deployments' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Failure signatures' })).toBeTruthy();
    expect(screen.getByText('Builds needing attention')).toBeTruthy();
  });

  it('renders the search and results archetype from the shared package', () => {
    render(
      <ScreenPreview
        screen='search'
        state='ready'
      />,
    );
    expect(screen.getByRole('heading', { name: 'Search' })).toBeTruthy();
    expect(screen.getByRole('searchbox', { name: 'Search incidents' })).toBeTruthy();
    expect(screen.getByText('128 results')).toBeTruthy();
  });

  it('renders the empty and error states of both archetypes', () => {
    const { rerender } = render(
      <ScreenPreview
        screen='dashboard'
        state='empty'
      />,
    );
    expect(screen.getAllByText('No deployments yet').length).toBeGreaterThan(0);

    rerender(
      <ScreenPreview
        screen='search'
        state='empty'
      />,
    );
    expect(screen.getByText(/No results for/)).toBeTruthy();

    rerender(
      <ScreenPreview
        screen='search'
        state='error'
      />,
    );
    expect(screen.getByText('Search index is unavailable')).toBeTruthy();
  });
});

describe('theme studio screens tab', () => {
  it('updates the live preview with theme, density and scheme changes', () => {
    const { container } = render(<ThemeStudio />);
    const canvas = container.querySelector<HTMLElement>('.canvas');
    const style = () => container.querySelector('style')?.textContent ?? '';
    expect(canvas).toBeTruthy();

    // The Screens tab opens on the shared operational dashboard composition.
    expect(screen.getByRole('heading', { name: 'Deployments' })).toBeTruthy();
    expect(canvas!.dataset.rdkTheme).toBe('studio');
    expect(canvas!.dataset.rdkScheme).toBe('light');

    const lightCss = style();
    fireEvent.click(screen.getByText('Dark'));
    expect(canvas!.dataset.rdkScheme).toBe('dark');
    expect(style()).not.toBe(lightCss);

    fireEvent.click(screen.getByText('More settings'));
    const density = screen.getByRole('slider', { name: 'Density' });
    fireEvent.keyDown(density, { key: 'ArrowRight' });
    expect(canvas!.style.getPropertyValue('--rdk-scale-space')).toBe('1.125');
    expect(canvas!.style.getPropertyValue('--rdk-scale-font')).toBe('1');

    const compactCss = style();
    fireEvent.click(screen.getByText('Graphite'));
    expect(style()).not.toBe(compactCss);

    fireEvent.click(screen.getByText('Search and results'));
    expect(screen.getByRole('searchbox', { name: 'Search incidents' })).toBeTruthy();

    fireEvent.click(screen.getByText('Empty'));
    expect(screen.getByText(/No results for/)).toBeTruthy();
  });
});
