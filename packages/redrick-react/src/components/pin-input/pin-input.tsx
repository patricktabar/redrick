import {
  forwardRef,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './pin-input.css';

export interface PinInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** How many characters the code has. Six is the default because that is what a phone sends. */
  length?: number;
  /** Controlled value. Uncontrolled with `defaultValue` otherwise. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Fires once, when the last slot is filled. */
  onComplete?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  /** `numeric` strips everything but digits — the honest default for a code. */
  type?: 'numeric' | 'text';
  isDisabled?: boolean;
  isInvalid?: boolean;
  /** A visible label. Without it, `aria-label` is required — a code with no name is a puzzle. */
  label?: string;
  description?: string;
  errorMessage?: string;
  /** Passed to the input, so password managers and phones can autofill it. */
  autoComplete?: string;
  name?: string;
  autoFocus?: boolean;
}

/**
 * A single input with a row of slots painted over it.
 *
 * Six real inputs are a trap: each one is a field to the accessibility tree, paste lands in one slot, and
 * the backspace rule is yours to invent. One input keeps the native caret, the native paste and the native
 * announcement, and the slots are decoration.
 */
export const PinInput = forwardRef<HTMLInputElement, PinInputProps>(function PinInput(
  {
    className,
    length = 6,
    value,
    defaultValue = '',
    onValueChange,
    onComplete,
    size = 'md',
    type = 'numeric',
    isDisabled = false,
    isInvalid = false,
    label,
    description,
    errorMessage,
    autoComplete = 'one-time-code',
    name,
    autoFocus,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = `pin-${generatedId}`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const innerRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState(defaultValue.slice(0, length));
  const current = value ?? internal;
  const completeRef = useRef<string | null>(null);

  const sanitise = (raw: string) => (type === 'numeric' ? raw.replace(/\D/g, '') : raw).slice(0, length);

  const commit = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (next.length === length && completeRef.current !== next) {
      completeRef.current = next;
      onComplete?.(next);
    }
    if (next.length < length) completeRef.current = null;
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => commit(sanitise(event.target.value));

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = sanitise(event.clipboardData.getData('text'));
    if (pasted) commit(pasted);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // A code is entered left to right; Home and End move the caret there, nothing else to invent.
    if (event.key === 'Escape') innerRef.current?.blur();
  };

  const slots = Array.from({ length }, (_, index) => current[index] ?? '');
  const activeIndex = Math.min(current.length, length - 1);
  const describedBy = [description ? descriptionId : '', errorMessage ? errorId : ''].filter(Boolean).join(' ');

  return (
    <div
      data-rdk-part={markedName('rdk-pin')}
      className={cx('rdk-pin', className)}
      data-size={size}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      {...props}
    >
      {label ? (
        <label
          {...part('rdk-pin__label', 'rdk-label--md')}
          htmlFor={inputId}
        >
          {label}
        </label>
      ) : null}
      <div
        {...part('rdk-pin__frame')}
        data-rdk-focus='container'
        onMouseDown={() => innerRef.current?.focus()}
      >
        <input
          ref={(node) => {
            innerRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          id={inputId}
          name={name}
          {...part('rdk-pin__input')}
          data-rdk-focus='control'
          value={current}
          onChange={handleChange}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          inputMode={type === 'numeric' ? 'numeric' : 'text'}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={isDisabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy || undefined}
          maxLength={length}
          spellCheck={false}
          autoCapitalize='off'
          autoCorrect='off'
        />
        <div
          {...part('rdk-pin__slots')}
          aria-hidden='true'
        >
          {slots.map((character, index) => (
            <span
              key={index}
              {...part('rdk-pin__slot')}
              data-rdk-sheen='true'
              data-filled={character ? '' : undefined}
              data-active={index === activeIndex && current.length < length ? '' : undefined}
            >
              {character}
            </span>
          ))}
        </div>
      </div>
      {description ? (
        <p
          id={descriptionId}
          {...part('rdk-pin__description')}
        >
          {description}
        </p>
      ) : null}
      {errorMessage ? (
        <p
          id={errorId}
          {...part('rdk-pin__error')}
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
});
