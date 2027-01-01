import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  PROGRESS_SHAPES,
  PROGRESS_SIZES,
  PROGRESS_TONES,
  ProgressBar,
} from '../src/components/progress-bar/progress-bar.tsx';

describe('ProgressBar', () => {
  it('exposes progressbar semantics with a value', () => {
    render(
      <ProgressBar
        label='Uploading'
        value={40}
      />,
    );
    const el = screen.getByRole('progressbar');
    expect(el).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByText('Uploading')).toBeInTheDocument();
  });

  it('renders the value text when asked', () => {
    render(
      <ProgressBar
        label='Uploading'
        value={40}
        showValue
      />,
    );
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('supports indeterminate progress', () => {
    render(<ProgressBar label='Syncing' />);
    expect(document.querySelector('.rdk-progress__fill')).toHaveAttribute('data-indeterminate');
  });

  it('publishes tone and size', () => {
    render(
      <ProgressBar
        aria-label='Usage'
        value={70}
        tone='warning'
        size='sm'
      />,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-tone', 'warning');
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-size', 'sm');
  });

  it('carries the same six tones as Badge, info included', () => {
    expect(PROGRESS_TONES).toEqual(['neutral', 'accent', 'success', 'warning', 'danger', 'info']);
    render(
      <ProgressBar
        aria-label='Syncing'
        value={40}
        tone='info'
      />,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-tone', 'info');
  });

  it('exports the four sizes and both shapes', () => {
    expect(PROGRESS_SIZES).toEqual(['xs', 'sm', 'md', 'lg']);
    expect(PROGRESS_SHAPES).toEqual(['linear', 'circular']);
  });

  it('draws a circular ring with the same progressbar semantics and dash offset', () => {
    render(
      <ProgressBar
        label='Uploading'
        value={25}
        showValue
        shape='circular'
      />,
    );
    const el = screen.getByRole('progressbar');
    expect(el).toHaveAttribute('data-shape', 'circular');
    expect(el).toHaveAttribute('aria-valuenow', '25');
    const ring = document.querySelector('.rdk-progress__ring-fill');
    expect(ring).toHaveAttribute('pathLength', '100');
    expect(ring).toHaveAttribute('stroke-dasharray', '100');
    expect(ring).toHaveAttribute('stroke-dashoffset', '75');
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(document.querySelector('.rdk-progress__track')).toBeNull();
  });

  it('announces an indeterminate ring without a value and omits the value label', () => {
    render(
      <ProgressBar
        label='Syncing'
        showValue
        shape='circular'
      />,
    );
    const el = screen.getByRole('progressbar');
    expect(el).not.toHaveAttribute('aria-valuenow');
    expect(el).toHaveAttribute('data-shape', 'circular');
    expect(document.querySelector('.rdk-progress__ring-fill')).toHaveAttribute('data-indeterminate');
    expect(document.querySelector('.rdk-progress__value')).toBeNull();
  });

  it('stops the ring animation under reduced motion', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/components/progress-bar/progress-bar.css'), 'utf8');
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.rdk-progress__ring-fill\[data-indeterminate\]\s*\{\s*animation:\s*none;/,
    );
  });
});
