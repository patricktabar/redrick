import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import './credit-card.css';

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'generic';

export interface CreditCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The three field labels on the back and the front. English by default. */
  labels?: { holder?: string; expires?: string; cvc?: string };
  /** The full number. Masked before it is drawn; the component never renders more than the last four. */
  number: string;
  /** `YYYY-MM`. */
  expiry: string;
  /** The name as it is printed on the card. */
  holder: string;
  brand?: CardBrand;
  /** Last four visible; everything else as dots. */
  last4Visible?: boolean;
  /** Which face to show. */
  face?: 'front' | 'back';
  /** The security code, back face only. */
  cvc?: string;
}

const BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  generic: 'Card',
};

/**
 * A card, as it will be read aloud by someone holding it.
 *
 * The number is masked in the markup, not by CSS: a value painted with `color: transparent` is still in the
 * DOM, still selectable, and still in a screenshot's accessibility tree. `number` is only ever used to derive
 * the last four, and the full value is never written to the DOM.
 */
const CreditCard = forwardRef<HTMLDivElement, CreditCardProps>(function CreditCard(
  { className, number, expiry, holder, brand = 'generic', last4Visible = true, face = 'front', cvc, labels, ...props },
  ref,
) {
  const digits = number.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  const groups = last4Visible ? ['••••', '••••', '••••', last4] : ['••••', '••••', '••••', '••••'];

  return (
    <div
      ref={ref}
      className={cx('rdk-credit-card', className)}
      data-brand={brand}
      data-face={face}
      {...props}
    >
      {face === 'front' ? (
        <>
          <div className='rdk-credit-card__top'>
            <span className='rdk-credit-card__brand'>{BRAND_LABEL[brand]}</span>
            <span
              className='rdk-credit-card__chip'
              aria-hidden='true'
            />
          </div>
          <p className='rdk-credit-card__number'>{groups.join(' ')}</p>
          <div className='rdk-credit-card__bottom'>
            <span className='rdk-credit-card__field'>
              <span className='rdk-credit-card__label'>{labels?.holder ?? 'Card holder'}</span>
              <span className='rdk-credit-card__value'>{holder}</span>
            </span>
            <span className='rdk-credit-card__field'>
              <span className='rdk-credit-card__label'>{labels?.expires ?? 'Expires'}</span>
              <span className='rdk-credit-card__value'>{expiry}</span>
            </span>
          </div>
        </>
      ) : (
        <>
          <span
            className='rdk-credit-card__magnetic'
            aria-hidden='true'
          />
          <div className='rdk-credit-card__bottom'>
            <span className='rdk-credit-card__field'>
              <span className='rdk-credit-card__label'>{labels?.cvc ?? 'Security code'}</span>
              <span className='rdk-credit-card__value'>
                {cvc ? '•'.repeat(Math.max(cvc.length - 1, 0)) + cvc.slice(-1) : '•••'}
              </span>
            </span>
          </div>
        </>
      )}
    </div>
  );
});

export { CreditCard };
