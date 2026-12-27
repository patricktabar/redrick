import { Radio as RACRadio, RadioGroup as RACRadioGroup } from 'react-aria-components';
import { forwardRef, useState } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconStar } from '../../lib/icons.tsx';
import './rating.css';

export interface RatingProps {
  /**
   * A number, or `null` for "not rated yet". Interaction moves in whole stars; a fraction is how a
   * computed average is shown — 4.5 draws a half star.
   */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number) => void;
  /** How many stars. Five is the default because the sentence "five stars" already exists. */
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  /** Shows the value, does not change it — a review already given. */
  isReadOnly?: boolean;
  isDisabled?: boolean;
  /** Required: a row of stars with no name is a quiz. */
  label: string;
  /** Hide the visible label but keep it for screen readers. */
  isLabelHidden?: boolean;
  name?: string;
  className?: string;
}

/**
 * Stars are radios, not buttons. The choice is exclusive, `RadioGroup` already gives arrow-key movement,
 * a roving tab stop and a form value, and `aria-checked` is exactly "this many stars" to a screen reader.
 */
const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    value,
    defaultValue = null,
    onValueChange,
    max = 5,
    size = 'md',
    isReadOnly = false,
    isDisabled = false,
    label,
    isLabelHidden = false,
    name,
    className,
  },
  ref,
) {
  const [internal, setInternal] = useState<number | null>(defaultValue);
  const current = value !== undefined ? value : internal;
  const stars = Array.from({ length: max }, (_, index) => index + 1);

  return (
    <RACRadioGroup
      ref={ref}
      data-rdk-part={markedName('rdk-rating')}
      className={cx('rdk-rating', className)}
      data-size={size}
      data-readonly={isReadOnly || undefined}
      isReadOnly={isReadOnly}
      isDisabled={isDisabled}
      name={name}
      // The group holds whole stars: a fraction is drawn, and announced by the hidden text below.
      value={current === null ? null : String(Math.round(current))}
      onChange={(next) => {
        const parsed = Number(next);
        if (value === undefined) setInternal(parsed);
        onValueChange?.(parsed);
      }}
      aria-label={label}
    >
      {!isLabelHidden ? <span {...part('rdk-rating__label', 'rdk-label--md')}>{label}</span> : null}
      <div {...part('rdk-rating__stars')}>
        {stars.map((star) => {
          // 4.5 means the fifth star is half drawn: the fraction is a fact about the average, not a value
          // the group can hold, so the radio underneath still says "5 stars" for the keyboard.
          const fill = Math.min(Math.max((current ?? 0) - (star - 1), 0), 1);
          return (
            <RACRadio
              key={star}
              value={String(star)}
              // No `--on` class: the filled state is `data-filled`, which the stylesheet reads. A modifier
              // nothing styles is a class a consumer will find in the DOM and try to override.
              {...part('rdk-rating__star')}
              data-rdk-focus='control'
              data-filled={fill > 0 || undefined}
              data-half={(fill > 0 && fill < 1) || undefined}
            >
              <IconStar {...part('rdk-rating__star-outline')} />
              <IconStar
                {...part('rdk-rating__star-solid')}
                style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}
              />
              <span {...part('rdk-rating__sr')}>
                {star} star{star === 1 ? '' : 's'}
              </span>
            </RACRadio>
          );
        })}
      </div>
      {current !== null && !Number.isInteger(current) ? (
        <span {...part('rdk-rating__sr')}>{`Rated ${current} out of ${max}`}</span>
      ) : null}
    </RACRadioGroup>
  );
});

export { Rating };
