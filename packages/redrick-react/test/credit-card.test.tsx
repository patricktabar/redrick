import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CreditCard } from '../src/components/credit-card/credit-card.tsx';

describe('CreditCard', () => {
  it('masks the number in the markup and keeps only the last four', () => {
    const { container } = render(
      <CreditCard
        number='4242 4242 4242 4242'
        expiry='09/29'
        holder='Anna Rossi'
      />,
    );
    const text = container.textContent ?? '';
    expect(text).toContain('•••• •••• •••• 4242');
    expect(text).not.toContain('4242 4242 4242 4242');
  });

  it('draws the chip, the two circles and the contactless mark on the front', () => {
    const { container } = render(
      <CreditCard
        number='4242 4242 4242 4242'
        expiry='09/29'
        holder='Anna Rossi'
      />,
    );
    const marks = container.querySelector('.rdk-credit-card__marks');
    expect(marks?.querySelector('.rdk-credit-card__chip')).toBeTruthy();
    expect(marks?.querySelector('.rdk-credit-card__network')).toBeTruthy();
    const contactless = container.querySelector('.rdk-credit-card__contactless');
    expect(contactless?.querySelector('svg')).toBeTruthy();
    expect(contactless?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps the chip out of the top row and the back face without marks', () => {
    const { container } = render(
      <CreditCard
        number='4242 4242 4242 4242'
        expiry='09/29'
        holder='Anna Rossi'
        face='back'
        cvc='123'
      />,
    );
    expect(container.querySelector('.rdk-credit-card__marks')).toBeNull();
    expect(container.querySelector('.rdk-credit-card__magnetic')).toBeTruthy();
    expect(container.textContent).toContain('••3');
  });
});
