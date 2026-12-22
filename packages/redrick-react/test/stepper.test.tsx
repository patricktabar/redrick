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

  it('draws a dot instead of a glyph at size sm, and keeps the glyph at md', () => {
    const { container, rerender } = render(
      <Stepper size='sm'>
        <Stepper.Step index={1} status='current' title='Account' />
      </Stepper>,
    );
    const dot = container.querySelector('.rdk-stepper__marker')!;
    expect(dot.textContent).toBe('');
    expect(container.querySelector('.rdk-stepper')!.getAttribute('data-size')).toBe('sm');

    rerender(
      <Stepper>
        <Stepper.Step index={1} status='current' title='Account' />
      </Stepper>,
    );
    expect(container.querySelector('.rdk-stepper__marker')!.textContent).toBe('1');
  });

  it('lets a marker carry an icon, and keeps the state glyph when it does not', () => {
    const { container, rerender } = render(
      <Stepper>
        <Stepper.Step status='complete' title='Account' marker={<span data-testid='icon'>i</span>} />
      </Stepper>,
    );
    expect(container.querySelector('.rdk-stepper__marker [data-testid="icon"]')).not.toBeNull();
    expect(container.querySelector('.rdk-stepper__marker')!.textContent).toBe('i');

    rerender(
      <Stepper>
        <Stepper.Step status='complete' title='Account' />
      </Stepper>,
    );
    // The state still wins when nobody says otherwise: a complete step is a tick.
    expect(container.querySelector('.rdk-stepper__marker')!.textContent).toBe('✓');
  });

  it('ignores a marker at size sm — a dot has no inside', () => {
    const { container } = render(
      <Stepper size='sm'>
        <Stepper.Step status='complete' title='Account' marker={<span data-testid='icon'>i</span>} />
      </Stepper>,
    );
    expect(container.querySelector('.rdk-stepper__marker')!.textContent).toBe('');
  });
});
