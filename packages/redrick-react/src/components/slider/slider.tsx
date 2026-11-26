import {
  Label as RACLabel,
  Slider as RACSlider,
  SliderFill as RACFill,
  SliderOutput as RACOutput,
  SliderThumb as RACThumb,
  SliderTrack as RACTrack,
  type LabelProps,
  type SliderProps,
  type SliderThumbProps,
  type SliderTrackProps,
} from 'react-aria-components';
import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import './slider.css';

const Root = forwardRef<HTMLDivElement, SliderProps>(function SliderRoot({ className, ...props }, ref) {
  return (
    <RACSlider
      ref={ref}
      className={(renderProps) =>
        cx('rdk-slider', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function SliderLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-slider__label', className)}
      {...props}
    />
  );
});

const Track = forwardRef<HTMLDivElement, SliderTrackProps>(function SliderTrackInner({ className, ...props }, ref) {
  return (
    <RACTrack
      ref={ref}
      className={(renderProps) =>
        cx('rdk-slider__track', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Fill = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function SliderFillInner(
  { className, ...props },
  ref,
) {
  return (
    <RACFill
      ref={ref}
      className={cx('rdk-slider__fill', className)}
      {...props}
    />
  );
});

const Thumb = forwardRef<HTMLDivElement, SliderThumbProps>(function SliderThumbInner({ className, ...props }, ref) {
  return (
    <RACThumb
      ref={ref}
      className={(renderProps) =>
        cx('rdk-slider__thumb', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Output = forwardRef<HTMLOutputElement, HTMLAttributes<HTMLOutputElement>>(function SliderOutput(
  { className, ...props },
  ref,
) {
  return (
    <RACOutput
      ref={ref}
      className={cx('rdk-slider__output', className)}
      {...props}
    />
  );
});

export const Slider = { Root, Label, Track, Fill, Thumb, Output };
export type { SliderProps };
