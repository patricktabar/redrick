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
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './color-picker.css';

/**
 * React Aria's `ColorPicker` is a state provider, not a trigger: in 1.22 its props are
 * `StatelyColorPickerProps & SlotProps` and it renders a `Provider` holding the colour, area,
 * slider, field and swatch contexts — there is no `DialogTrigger` inside it. The React Aria
 * example pairs the trigger button with the popover through a `DialogTrigger` it lays out
 * itself; this family exposes `Trigger` and `Popover` as siblings instead, so the pair is wired
 * here, in the only element that contains both.
 *
 * `Root` owns the open state and the trigger ref; `Trigger` publishes `aria-expanded`; `Popover`
 * receives the ref it positions against plus `isOpen`/`onOpenChange`.
 * A `DialogTrigger` around the whole picker would have bound every pressable inside the
 * popover — the preset swatches included — to the trigger's onPress.
 */
interface Overlay {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  triggerId: string;
}

const OverlayContext = createContext<Overlay | null>(null);

const Root = ({ className, children, ...props }: ColorPickerProps & { className?: string }) => {
  const [isOpen, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();
  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
  }, []);
  const overlay = useMemo(
    () => ({ isOpen, setOpen, triggerRef, registerTrigger, triggerId }),
    [isOpen, registerTrigger, triggerId],
  );

  return (
    <div
      data-rdk-part={markedName('rdk-color')}
      className={cx('rdk-color', className)}
    >
      <OverlayContext.Provider value={overlay}>
        <RACColorPicker {...props}>{children}</RACColorPicker>
      </OverlayContext.Provider>
    </div>
  );
};

const Label = forwardRef<HTMLLabelElement, LabelProps>(function ColorPickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-color__label')}
      className={cx('rdk-color__label', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function ColorPickerTrigger(
  { className, onPress, ...props },
  ref,
) {
  const overlay = useContext(OverlayContext);
  const registerTrigger = overlay?.registerTrigger;
  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      registerTrigger?.(node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [registerTrigger, ref],
  );

  return (
    <RACButton
      ref={overlay ? setRef : ref}
      id={overlay?.triggerId}
      aria-expanded={overlay ? overlay.isOpen : undefined}
      onPress={(event) => {
        overlay?.setOpen(!overlay.isOpen);
        onPress?.(event);
      }}
      data-rdk-part={markedName('rdk-color__trigger')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-color__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function ColorPickerPopover(
  { className, 'aria-labelledby': labelledBy, ...props },
  ref,
) {
  const overlay = useContext(OverlayContext);
  // React Aria's own DialogTrigger names the overlay by the trigger; keep that fallback so the
  // dialog role the popover takes on is not unnamed, and leave an explicit label alone.
  const name = labelledBy ?? (props['aria-label'] ? undefined : overlay?.triggerId);

  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      triggerRef={overlay?.triggerRef}
      isOpen={overlay?.isOpen}
      onOpenChange={overlay?.setOpen}
      aria-labelledby={name}
      data-rdk-part={markedName('rdk-color__popover')}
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
      data-rdk-part={markedName('rdk-color__area')}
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
      data-rdk-part={markedName('rdk-color__thumb')}
      data-rdk-focus='control'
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
      data-rdk-part={markedName('rdk-color__slider')}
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
      data-rdk-part={markedName('rdk-color__track')}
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
      data-rdk-part={markedName('rdk-color__field')}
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
      data-rdk-part={markedName('rdk-color__input')}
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
      data-rdk-part={markedName('rdk-color__swatch')}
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
      data-rdk-part={markedName('rdk-color__swatches')}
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
      data-rdk-part={markedName('rdk-color__swatch-item')}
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
