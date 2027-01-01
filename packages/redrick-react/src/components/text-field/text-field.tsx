import {
  FieldError as RACFieldError,
  Input as RACInput,
  Label as RACLabel,
  Text as RACText,
  TextField as RACTextField,
  type FieldErrorProps,
  type InputProps,
  type LabelProps,
  type TextFieldProps as RACTextFieldProps,
  type TextProps,
} from 'react-aria-components';
import { Children, forwardRef, isValidElement, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import { FieldStateProvider, useFieldState } from '../../lib/field-state.tsx';
import { IconEye, IconEyeOff, IconX } from '../../lib/icons.tsx';
import { Spinner } from '../spinner/spinner.tsx';
import './text-field.css';

export interface TextFieldProps extends RACTextFieldProps {
  size?: ControlSize;
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
  /**
   * The field is waiting for the server. It stays editable unless you also disable it — a field that
   * freezes on every keystroke's round trip is a field nobody can type in.
   */
  isPending?: boolean;
  /**
   * Adds the show/hide toggle to a password field. Off by default and it stays the consumer's call:
   * some products forbid revealing a credential, and a reveal button is a policy, not a nicety.
   */
  revealable?: boolean;
}

const Root = forwardRef<HTMLDivElement, TextFieldProps>(function TextFieldRoot(
  {
    className,
    size = 'md',
    shape = 'rounded',
    surface = 'solid',
    type,
    onChange,
    value,
    defaultValue,
    maxLength,
    isPending = false,
    revealable = false,
    children,
    ...props
  },
  ref,
) {
  const [revealed, setRevealed] = useState(false);
  // Mirror the value so `TextField.Clear` and `TextField.Count` can read it without reaching into
  // React Aria's state.
  const [mirrored, setMirrored] = useState(String(defaultValue ?? ''));
  const current = String(value ?? mirrored);
  const filled = current.length > 0;
  const clear = () => {
    setMirrored('');
    onChange?.('');
  };

  return (
    <FieldStateProvider
      value={{
        filled,
        clear,
        length: current.length,
        maxLength,
        pending: isPending,
        revealable: revealable && type === 'password',
        revealed,
        toggleReveal: () => setRevealed((prev) => !prev),
      }}
    >
      <FieldAxesProvider
        shape={shape}
        surface={surface}
      >
        <RACTextField
          ref={ref}
          data-rdk-part={markedName('rdk-field')}
          className={(renderProps) =>
            cx('rdk-field', typeof className === 'function' ? className(renderProps) : className)
          }
          data-size={size}
          data-shape={shape}
          data-surface={surface}
          data-pending={isPending ? 'true' : undefined}
          /* The type has to change here: the root owns it, so an input that sets its own is ignored. */
          /* The toggle is the root's promise: drop `revealable` and the dots come back. */
          type={type === 'password' && revealable && revealed ? 'text' : type}
          maxLength={maxLength}
          /*
           * The mirrored value is always what the input renders, so `TextField.Clear` works in an
           * uncontrolled field too: calling onChange('') without owning the value left the text on screen.
           */
          value={value ?? mirrored}
          onChange={(next) => {
            setMirrored(next);
            onChange?.(next);
          }}
          {...props}
        >
          {children}
        </RACTextField>
      </FieldAxesProvider>
    </FieldStateProvider>
  );
});

/** Wraps the input when the field carries addons, an icon or a clear button. */
const Group = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(function TextFieldGroup(
  { className, children, ...props },
  ref,
) {
  const { pending, revealable } = useFieldState();
  const { surface } = useFieldAxes();
  const kids = Children.toArray(children);
  const placed = (slot: unknown) => kids.some((kid) => isValidElement(kid) && kid.type === slot);
  return (
    <div
      ref={ref}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
      data-rdk-part={markedName('rdk-field__group')}
      data-rdk-focus='container'
      className={cx('rdk-field__group', className)}
      {...props}
    >
      {children}
      {revealable && !placed(Reveal) ? <Reveal /> : null}
      {pending && !placed(Pending) ? <Pending /> : null}
    </div>
  );
});

/** A prefix, suffix, unit or icon that lives inside the field's border. */
const Addon = forwardRef<HTMLSpanElement, { className?: string; side?: 'start' | 'end'; children?: ReactNode }>(
  function TextFieldAddon({ className, side = 'start', ...props }, ref) {
    return (
      <span
        ref={ref}
        data-side={side}
        data-rdk-part={markedName('rdk-field__addon')}
        className={cx('rdk-field__addon', className)}
        {...props}
      />
    );
  },
);

/** Empties the field. Renders nothing while the field is empty, so there is never a dead control. */
const Clear = forwardRef<HTMLButtonElement, { className?: string; label?: string }>(function TextFieldClear(
  { className, label = 'Clear', ...props },
  ref,
) {
  const { filled, clear } = useFieldState();
  if (!filled) return null;
  return (
    <button
      ref={ref}
      type='button'
      aria-label={label}
      data-rdk-part={markedName('rdk-field__clear')}
      className={cx('rdk-field__clear', className)}
      onClick={clear}
      {...props}
    >
      <IconX />
    </button>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TextFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-field__label')}
      className={cx('rdk-field__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Control = forwardRef<HTMLInputElement, InputProps>(function TextFieldInput({ className, ...props }, ref) {
  const { pending } = useFieldState();
  const { surface } = useFieldAxes();
  return (
    <RACInput
      ref={ref}
      /* React Aria puts the input's type on the root; announcing the wait belongs on the control. */
      aria-busy={pending || undefined}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
      data-rdk-part={markedName('rdk-field__control')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-field__control', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/**
 * A button that flips a password field between its dots and its characters. It is a toggle, not a
 * checkbox: `aria-pressed` says the state, and the label says what pressing it will do next.
 */
const Reveal = forwardRef<HTMLButtonElement, { className?: string; showLabel?: string; hideLabel?: string }>(
  function TextFieldReveal({ className, showLabel = 'Show password', hideLabel = 'Hide password', ...props }, ref) {
    const { revealed, toggleReveal } = useFieldState();
    return (
      <button
        ref={ref}
        type='button'
        aria-pressed={revealed}
        aria-label={revealed ? hideLabel : showLabel}
        data-rdk-part={markedName('rdk-field__reveal')}
        className={cx('rdk-field__reveal', className)}
        onClick={toggleReveal}
        {...props}
      >
        {revealed ? <IconEyeOff /> : <IconEye />}
      </button>
    );
  },
);

/** The wait, drawn where the field is: inside its border, at the trailing edge. */
const Pending = forwardRef<HTMLSpanElement, { className?: string; label?: string }>(function TextFieldPending(
  { className, label = 'Loading', ...props },
  ref,
) {
  const { pending } = useFieldState();
  if (!pending) return null;
  return (
    <span
      ref={ref}
      aria-hidden='true'
      data-rdk-part={markedName('rdk-field__pending')}
      className={cx('rdk-field__pending', className)}
      {...props}
    >
      <Spinner
        size='sm'
        label={label}
      />
    </span>
  );
});

/** Description slot: RAC wires `aria-describedby` for us. */
const Description = forwardRef<HTMLElement, TextProps>(function TextFieldDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-field__hint')}
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TextFieldError({ className, ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      data-rdk-part={markedName('rdk-field__error')}
      className={(renderProps) =>
        cx('rdk-field__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/**
 * Characters typed against the limit. Sits next to the description, never inside the input: a counter
 * that moves the text you are typing is worse than no counter.
 *
 * `aria-live="polite"` so a screen reader hears the limit approaching, but not on every keystroke —
 * React Aria's `Text` already announces errors and descriptions, this adds only the number.
 */
const Count = forwardRef<HTMLSpanElement, { className?: string }>(function TextFieldCount(
  { className, ...props },
  ref,
) {
  const { length, maxLength } = useFieldState();
  const ratio = maxLength ? length / maxLength : 0;
  const over = maxLength !== undefined && length > maxLength;
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-field__count')}
      className={cx('rdk-field__count', className)}
      data-near-limit={maxLength && ratio >= 0.9 && !over ? 'true' : undefined}
      data-over-limit={over ? 'true' : undefined}
      aria-live='polite'
      {...props}
    >
      {maxLength ? `${length} / ${maxLength}` : String(length)}
    </span>
  );
});

export const TextField = { Root, Label, Group, Addon, Control, Clear, Reveal, Pending, Description, Error, Count };
