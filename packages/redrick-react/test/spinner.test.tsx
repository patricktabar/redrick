import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Spinner } from '../src/components/spinner/spinner.tsx';

describe('Spinner', () => {
  it('is decorative unless it is given a name', () => {
    const { container, rerender } = render(<Spinner />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    rerender(<Spinner label='Loading invoices' />);
    expect(screen.getByRole('status', { name: 'Loading invoices' })).toBeInTheDocument();
  });

  it('carries shape, size and tone as data attributes', () => {
    const { container } = render(
      <Spinner variant='comet' size='lg' tone='duo' />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'comet');
    expect(root).toHaveAttribute('data-size', 'lg');
    expect(root).toHaveAttribute('data-tone', 'duo');
    expect(root.querySelectorAll('.rdk-spinner__part')).toHaveLength(0);
  });

  it('draws three parts for dots and none for the arc', () => {
    const { container, rerender } = render(<Spinner variant='dots' />);
    expect(container.querySelectorAll('.rdk-spinner__part')).toHaveLength(3);
    rerender(<Spinner variant='arc' />);
    expect(container.querySelectorAll('.rdk-spinner__part')).toHaveLength(0);
  });

  it('gives the pulse a core and two rings', () => {
    const { container } = render(<Spinner variant='pulse' />);
    expect(container.querySelectorAll('.rdk-spinner__core')).toHaveLength(1);
    expect(container.querySelectorAll('.rdk-spinner__part')).toHaveLength(2);
  });

  it('no longer offers orbit: it read as a gear, not as loading', () => {
    // @ts-expect-error `orbit` was removed in favour of `comet`; if it comes back, delete this guard.
    render(<Spinner variant='orbit' />);
  });
});
