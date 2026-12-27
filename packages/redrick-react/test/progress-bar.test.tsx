import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROGRESS_TONES, ProgressBar } from '../src/components/progress-bar/progress-bar.tsx';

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
});
