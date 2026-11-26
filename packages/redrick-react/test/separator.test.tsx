import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Separator } from '../src/components/separator/separator.tsx';

describe('Separator', () => {
  it('renders a separator by default', () => {
    render(<Separator />);
    // Horizontal is the implicit orientation, so RAC omits the attribute.
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('supports vertical orientation and variants', () => {
    render(
      <Separator
        orientation='vertical'
        variant='strong'
      />,
    );
    const el = screen.getByRole('separator');
    expect(el).toHaveAttribute('aria-orientation', 'vertical');
    expect(el).toHaveAttribute('data-variant', 'strong');
  });
});
