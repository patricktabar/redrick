import {
  Button as RACButton,
  ColorArea as RACColorArea,
  ColorField as RACColorField,
  ColorPicker as RACColorPicker,
  ColorSlider as RACColorSlider,
  ColorSwatch as RACColorSwatch,
  ColorSwatchPicker as RACColorSwatchPicker,
  ColorSwatchPickerItem as RACColorSwatchPickerItem,
  ColorThumb as RACColorThumb,
  Input as RACInput,
  Label as RACLabel,
  Popover as RACPopover,
  SliderTrack as RACSliderTrack,
  type ButtonProps,
  type ColorAreaProps,
  type ColorFieldProps,
  type ColorPickerProps,
  type ColorSliderProps,
  type ColorSwatchPickerItemProps,
  type ColorSwatchPickerProps,
  type ColorSwatchProps,
  type ColorThumbProps,
  type InputProps,
  type LabelProps,
  type PopoverProps,
  type SliderTrackProps,
} from 'react-aria-components';
import type { Color } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './color-picker.css';

/** RACColorPicker takes neither ref nor className in 1.22, so the wrapper owns the box. */
const Root = ({ className, ...props }: ColorPickerProps & { className?: string }) => (
  <div className={cx('rdk-color', className)}>
    <RACColorPicker {...props} />
  </div>
);

const Label = forwardRef<HTMLLabelElement, LabelProps>(function ColorPickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-color__label', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function ColorPickerTrigger({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function ColorPickerPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      className={(renderProps) =>
        cx('rdk-color__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Area = forwardRef<HTMLDivElement, ColorAreaProps>(function ColorPickerArea({ className, ...props }, ref) {
  return (
    <RACColorArea
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__area', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {typeof props.children === 'function' ? props.children(renderProps) : props.children}
          <Thumb />
        </>
      )}
    </RACColorArea>
  );
});

const Thumb = forwardRef<HTMLDivElement, ColorThumbProps>(function ColorPickerThumb({ className, ...props }, ref) {
  return (
    <RACColorThumb
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__thumb', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Slider = forwardRef<HTMLDivElement, ColorSliderProps>(function ColorPickerSlider({ className, ...props }, ref) {
  return (
    <RACColorSlider
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__slider', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const SliderTrack = forwardRef<HTMLDivElement, SliderTrackProps>(function ColorPickerTrack(
  { className, ...props },
  ref,
) {
  return (
    <RACSliderTrack
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__track', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Field = forwardRef<HTMLDivElement, ColorFieldProps>(function ColorPickerField({ className, ...props }, ref) {
  return (
    <RACColorField
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__field', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const FieldInput = forwardRef<HTMLInputElement, InputProps>(function ColorPickerFieldInput(
  { className, ...props },
  ref,
) {
  return (
    <RACInput
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Swatch = forwardRef<HTMLDivElement, ColorSwatchProps>(function ColorPickerSwatch({ className, ...props }, ref) {
  return (
    <RACColorSwatch
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__swatch', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const SwatchPicker = forwardRef<HTMLDivElement, ColorSwatchPickerProps>(function ColorPickerSwatchPicker(
  { className, ...props },
  ref,
) {
  return (
    <RACColorSwatchPicker
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__swatches', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const SwatchPickerItem = forwardRef<HTMLDivElement, ColorSwatchPickerItemProps>(function ColorPickerSwatchPickerItem(
  { className, ...props },
  ref,
) {
  return (
    <RACColorSwatchPickerItem
      ref={ref}
      className={(renderProps) =>
        cx('rdk-color__swatch-item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export type { Color };
export const ColorPicker = {
  Root,
  Label,
  Trigger,
  Popover,
  Area,
  Thumb,
  Slider,
  SliderTrack,
  Field,
  FieldInput,
  Swatch,
  SwatchPicker,
  SwatchPickerItem,
};
