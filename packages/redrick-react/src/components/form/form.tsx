import { Form as RACForm, type FormProps } from 'react-aria-components';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import './form.css';

const Root = forwardRef<HTMLFormElement, FormProps>(function FormRoot(
  { className, validationBehavior = 'native', ...props },
  ref,
) {
  return (
    <RACForm
      ref={ref}
      validationBehavior={validationBehavior}
      data-rdk-part={markedName('rdk-form')}
      className={cx('rdk-form', className)}
      {...props}
    />
  );
});

/** Footer for submit/reset actions; keeps the gap and alignment out of every consumer. */
const Actions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { children?: ReactNode }>(
  function FormActions({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-form__actions')}
        className={cx('rdk-form__actions', className)}
        {...props}
      />
    );
  },
);

/**
 * Form-level message. RAC validates per field; this is for failures that belong to the whole
 * submission (network, server-side rules) and for the summary a screen reader hits first.
 */
const Error = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FormError(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role='alert'
      data-rdk-part={markedName('rdk-form__error')}
      className={cx('rdk-form__error', className)}
      {...props}
    />
  );
});

export const Form = { Root, Actions, Error };
export type { FormProps };
