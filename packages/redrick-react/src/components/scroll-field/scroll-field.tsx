import { forwardRef, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './scroll-field.css';

export interface ScrollFieldProps {
  /** The visible name. Hidden from the eye only when `isLabelHidden`. */
  label: string;
  isLabelHidden?: boolean;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Shown after the number, inside the field: `min`, `kg`, `°`. */
  unit?: string;
  /** How wide the number column is: 2 digits (small), 3 (medium), 4 (large). */
  digits?: 2 | 3 | 4;
  isDisabled?: boolean;
  name?: string;
  className?: string;
}

/**
 * A number chosen by scrolling, not by typing: one row in focus, its neighbours fading above and below.
 *
 * It is a `spinbutton` to assistive technology — arrows change the value, one tab stop, `aria-valuenow` — and
 * a snap-scrolling list to the eye. The two are the same state; the list is how it is drawn.
 */
export const ScrollField = forwardRef<HTMLDivElement, ScrollFieldProps>(function ScrollField(
  {
    label,
    isLabelHidden = false,
    min = 0,
    max = 60,
    step = 1,
    value,
    defaultValue,
    onValueChange,
    unit,
    digits = 2,
    isDisabled = false,
    name,
    className,
  },
  ref,
) {
  const listId = `scroll-field-${useId()}`;
  const values: number[] = [];
  for (let current = min; current <= max; current += step) values.push(current);
  const toIndex = (raw: number) => Math.min(Math.max(Math.round((raw - min) / step), 0), values.length - 1);

  const [internal, setInternal] = useState(defaultValue ?? min);
  const current = value ?? internal;
  const index = toIndex(current);
  const listRef = useRef<HTMLDivElement>(null);
  const settle = useRef<number | null>(null);
  const rowHeight = useRef(0);

  const commit = useCallback(
    (next: number) => {
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  const scrollToIndex = useCallback((target: number, smooth: boolean) => {
    const list = listRef.current;
    if (!list || !rowHeight.current) return;
    list.scrollTo({ top: target * rowHeight.current, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Place the field on the current value once the row height is known.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const row = list.querySelector<HTMLElement>('.rdk-scroll-field__row');
    if (!row) return;
    rowHeight.current = row.getBoundingClientRect().height;
    scrollToIndex(toIndex(current), false);
    // Only on mount: later moves are the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    const list = listRef.current;
    if (!list || !rowHeight.current) return;
    if (settle.current) window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const next = toIndex(min + Math.round(list.scrollTop / rowHeight.current) * step);
      const settled = values[next];
      if (settled !== undefined && settled !== current) commit(settled);
    }, 130);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const deltas: Record<string, number> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };
    const delta = deltas[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const next = Math.min(Math.max(index + delta, 0), values.length - 1);
    const nextValue = values[next];
    if (nextValue === undefined) return;
    commit(nextValue);
    scrollToIndex(next, true);
  };

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-scroll-field')}
      className={cx('rdk-scroll-field', className)}
      data-disabled={isDisabled || undefined}
      data-digits={digits}
    >
      <span {...part('rdk-scroll-field__label', 'rdk-label--md', isLabelHidden && 'rdk-scroll-field__sr')}>{label}</span>
      <div
        {...part('rdk-scroll-field__frame')}
        data-rdk-focus='control'
        role='spinbutton'
        tabIndex={isDisabled ? -1 : 0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={unit ? `${current} ${unit}` : String(current)}
        aria-label={label}
        aria-disabled={isDisabled || undefined}
        onKeyDown={handleKeyDown}
      >
        <div
          ref={listRef}
          id={listId}
          {...part('rdk-scroll-field__list')}
          onScroll={isDisabled ? undefined : handleScroll}
        >
          {values.map((rowValue) => (
            <div
              key={rowValue}
              {...part('rdk-scroll-field__row')}
              data-current={rowValue === current || undefined}
            >
              {rowValue}
            </div>
          ))}
        </div>
        {unit ? <span {...part('rdk-scroll-field__unit')}>{unit}</span> : null}
        {name ? (
          <input
            type='hidden'
            name={name}
            value={current}
          />
        ) : null}
      </div>
    </div>
  );
});
