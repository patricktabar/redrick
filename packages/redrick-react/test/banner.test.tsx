import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Banner } from '../src/components/banner/banner.tsx';

describe('Banner', () => {
  it('renders as a status region for informational tones', () => {
    render(<Banner tone='info'>Your trial ends in 5 days.</Banner>);
    expect(screen.getByRole('status')).toHaveTextContent('Your trial ends in 5 days.');
  });

  it('escalates to alert for warning and danger', () => {
    render(
      <Banner
        tone='danger'
        title='Payment failed'
      >
        Update your card.
      </Banner>,
    );
    const el = screen.getByRole('alert');
    expect(el).toHaveTextContent('Payment failed');
    expect(el).toHaveTextContent('Update your card.');
  });

  it('renders a dismiss button only when asked', async () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Banner>Quiet</Banner>);
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();
    rerender(
      <Banner
        dismissible
        onDismiss={onDismiss}
      >
        Dismissable
      </Banner>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('exposes tone and emphasis as attributes', () => {
    render(
      <Banner
        tone='success'
        emphasis='outline'
      >
        Saved
      </Banner>,
    );
    const el = screen.getByRole('status');
    expect(el).toHaveAttribute('data-tone', 'success');
    expect(el).toHaveAttribute('data-emphasis', 'outline');
  });
});
