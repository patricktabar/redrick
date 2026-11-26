import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Meter } from '../src/components/meter/meter.tsx';

describe('Meter', () => {
  it('renders meter semantics with a value', () => {
    render(
      <Meter
        label='Storage'
        value={62}
        maxValue={100}
      />,
    );
    const el = screen.getByRole('meter');
    expect(el).toHaveAttribute('aria-valuenow', '62');
    expect(screen.getByText('Storage')).toBeInTheDocument();
  });

  it('renders the value text', () => {
    render(
      <Meter
        label='Storage'
        value={62}
        maxValue={100}
        showValue
      />,
    );
    expect(screen.getByText('62%')).toBeInTheDocument();
  });

  it('flags high usage', () => {
    render(
      <Meter
        label='Storage'
        value={95}
        maxValue={100}
      />,
    );
    expect(document.querySelector('.rdk-meter__fill')).toHaveAttribute('data-high');
  });
});
