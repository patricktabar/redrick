import {
  Radio as RACRadio,
  RadioGroup as RACRadioGroup,
  type RadioGroupProps,
  type RadioProps as RACRadioProps,
  type RadioRenderProps,
} from 'react-aria-components';
import { createContext, forwardRef, useContext, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './radio.css';

export interface RadioProps extends Omit<RACRadioProps, 'children'> {
  children?: ReactNode | ((renderProps: RadioRenderProps) => ReactNode);
  size?: ControlSize;
}

/** Set by the group so a row of radios does not repeat the size on every option. */
const RadioSizeContext = createContext<ControlSize | null>(null);

export const Radio = forwardRef<HTMLLabelElement, RadioProps>(function Radio(
  { className, children, size, ...props },
  ref,
) {
  const groupSize = useContext(RadioSizeContext);
  const resolved = size ?? groupSize ?? 'md';
  return (
    <RACRadio
      ref={ref}
      data-size={resolved}
      data-rdk-part={markedName('rdk-radio')}
      data-rdk-focus='control'
      className={(renderProps) => cx('rdk-radio', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {(renderProps) => (
        <>
          <span
            {...part('rdk-radio__circle')}
            aria-hidden='true'
          />
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </RACRadio>
  );
});

export interface RadioGroupWrapperProps extends RadioGroupProps {
  children?: ReactNode;
  /** Applies to every option in the group; an individual Radio may still override it. */
  size?: ControlSize;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupWrapperProps>(function RadioGroup(
  { className, children, size, ...props },
  ref,
) {
  return (
    <RACRadioGroup
      ref={ref}
      data-size={size}
      data-rdk-part={markedName('rdk-radio-group')}
      className={(renderProps) =>
        cx('rdk-radio-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <RadioSizeContext.Provider value={size ?? null}>{children}</RadioSizeContext.Provider>
    </RACRadioGroup>
  );
});
