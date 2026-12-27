import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
      data-rdk-part={markedName('rdk-credit-card')}
      className={cx('rdk-credit-card', className)}
      data-brand={brand}
      data-face={face}
      {...props}
    >
      {face === 'front' ? (
        <>
          <div {...part('rdk-credit-card__top')}>
            <span {...part('rdk-credit-card__brand')}>{BRAND_LABEL[brand]}</span>
            <span
              {...part('rdk-credit-card__contactless')}
              aria-hidden='true'
            >
              <svg
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.8'
                strokeLinecap='round'
              >
                <path d='M8 8.6a5 5 0 0 1 0 6.8' />
                <path d='M11.4 6.4a9 9 0 0 1 0 11.2' />
                <path d='M14.8 4.2a13 13 0 0 1 0 15.6' />
              </svg>
            </span>
          </div>
          <p {...part('rdk-credit-card__number')}>{groups.join(' ')}</p>
          <div {...part('rdk-credit-card__bottom')}>
            <span {...part('rdk-credit-card__field')}>
              <span {...part('rdk-credit-card__label', 'rdk-label--sm')}>{labels?.holder ?? 'Card holder'}</span>
              <span {...part('rdk-credit-card__value')}>{holder}</span>
            </span>
            <span {...part('rdk-credit-card__field')}>
              <span {...part('rdk-credit-card__label', 'rdk-label--sm')}>{labels?.expires ?? 'Expires'}</span>
              <span {...part('rdk-credit-card__value')}>{expiry}</span>
            </span>
            <span {...part('rdk-credit-card__marks')}>
              <span
                {...part('rdk-credit-card__chip')}
                aria-hidden='true'
              />
              <span
                {...part('rdk-credit-card__network')}
                aria-hidden='true'
              />
            </span>
          </div>
        </>
      ) : (
        <>
          <span
            {...part('rdk-credit-card__magnetic')}
            aria-hidden='true'
          />
          <div {...part('rdk-credit-card__bottom')}>
            <span {...part('rdk-credit-card__field')}>
              <span {...part('rdk-credit-card__label', 'rdk-label--sm')}>{labels?.cvc ?? 'Security code'}</span>
              <span {...part('rdk-credit-card__value')}>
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
