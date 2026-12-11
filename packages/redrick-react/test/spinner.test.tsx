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
      <Spinner variant='orbit' size='lg' tone='duo' />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'orbit');
    expect(root).toHaveAttribute('data-size', 'lg');
    expect(root).toHaveAttribute('data-tone', 'duo');
    expect(root.querySelectorAll('.rdk-spinner__part')).toHaveLength(2);
  });

  it('draws three parts for dots and none for the arc', () => {
    const { container, rerender } = render(<Spinner variant='dots' />);
    expect(container.querySelectorAll('.rdk-spinner__part')).toHaveLength(3);
    rerender(<Spinner variant='arc' />);
    expect(container.querySelectorAll('.rdk-spinner__part')).toHaveLength(0);
  });
});
