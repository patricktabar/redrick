import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Stepper, announceStep } from '../src/components/stepper/stepper.tsx';

describe('Stepper', () => {
  it('is an ordered list with a name, because the order is the meaning', () => {
    render(
      <Stepper label='Checkout'>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
        />
        <Stepper.Step
          index={2}
          status='current'
          title='Payment'
        />
      </Stepper>,
    );
    const list = screen.getByRole('list', { name: 'Checkout' });
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('marks exactly one step as current', () => {
    const { container } = render(
      <Stepper>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
        />
        <Stepper.Step
          index={2}
          status='current'
          title='Payment'
        />
        <Stepper.Step
          index={3}
          status='upcoming'
          title='Review'
        />
      </Stepper>,
    );
    const current = container.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toContain('Payment');
  });

  it('gives the three states three glyphs, not three colours', () => {
    const { container } = render(
      <Stepper>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
        />
        <Stepper.Step
          index={2}
          status='error'
          title='Payment'
        />
        <Stepper.Step
          index={3}
          status='upcoming'
          title='Review'
        />
      </Stepper>,
    );
    const markers = [...container.querySelectorAll('.rdk-stepper__marker')].map((node) => node.textContent);
    expect(markers).toEqual(['✓', '!', '3']);
  });

  it('makes a step a link only when it has somewhere to go', () => {
    render(
      <Stepper>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
          href='#account'
        />
        <Stepper.Step
          index={2}
          status='upcoming'
          title='Review'
          href='#review'
        />
      </Stepper>,
    );
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '#account');
  });

  it('builds the sentence a screen reader needs, so the caller owns the live region', () => {
    expect(announceStep(2, 4, 'Payment')).toBe('Step 2 of 4: Payment');
  });
});
