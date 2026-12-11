import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoState } from '../src/components/info-state/info-state.tsx';

describe('InfoState', () => {
  it('draws the empty/error/waiting answer with its copy', () => {
    render(<InfoState title='Nessuna commessa' description='Apri una nuova commessa per iniziare.' />);
    expect(screen.getByText('Nessuna commessa')).toBeVisible();
    expect(screen.getByText('Apri una nuova commessa per iniziare.')).toBeVisible();
  });

  /* The consumer's «non ancora»: present and announced, visibly not actionable yet. */
  it('carries the pending state and keeps the copy readable', () => {
    const { container } = render(
      <InfoState
        tone='pending'
        title='Non ancora'
        description='Arriva con la consegna del preventivo.'
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-tone', 'pending');
    expect(screen.getByText('Non ancora')).toBeVisible();
    expect(screen.getByText('Arriva con la consegna del preventivo.')).toBeVisible();
  });

  it('maps each tone onto the root attribute', () => {
    const { container } = render(<InfoState tone='danger' title='Fattura respinta' />);
    expect(container.firstElementChild).toHaveAttribute('data-tone', 'danger');
  });
});
