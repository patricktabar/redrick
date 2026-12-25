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
import { parseColor as parseColorString, type Color } from 'react-aria-components';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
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
export interface ColorPreset {
  /** Any CSS colour the field accepts: hex is the one the generator emits. */
  value: string;
  /** The step and the job — "9 · solid". A square alone says nothing. */
  label?: string;
}

interface Overlay {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  triggerId: string;
  presets?: ColorPreset[];
  presetsLabel: string;
  color: Color;
  setColor: (color: Color) => void;
}

const toColor = (input: string | Color): Color => (typeof input === 'string' ? parseColorString(input) : input);

const OverlayContext = createContext<Overlay | null>(null);

const Root = ({
  className,
  children,
  presets,
  presetsLabel = 'Presets',
  defaultValue,
  value,
  onChange,
  ...props
}: ColorPickerProps & { className?: string; presets?: ColorPreset[]; presetsLabel?: string }) => {
  const [isOpen, setOpen] = useState(false);
  const [inner, setInner] = useState<Color>(() => toColor(value ?? defaultValue ?? '#000000'));
  const color = value === undefined ? inner : toColor(value);
  const setColor = useCallback(
    (next: Color) => {
      setInner(next);
      onChange?.(next);
    },
    [onChange],
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();
  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
  }, []);
  const overlay = useMemo(
    () => ({ isOpen, setOpen, triggerRef, registerTrigger, triggerId, presets, presetsLabel, color, setColor }),
    [isOpen, registerTrigger, triggerId, presets, presetsLabel, color, setColor],
  );

  return (
    <div
      data-rdk-part={markedName('rdk-color')}
      className={cx('rdk-color', className)}
    >
      <OverlayContext.Provider value={overlay}>
        <RACColorPicker
          value={color}
          onChange={setColor}
          {...props}
        >
          {children}
        </RACColorPicker>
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
  { className, children, 'aria-labelledby': labelledBy, ...props },
  ref,
) {
  const overlay = useContext(OverlayContext);
  // React Aria's own DialogTrigger names the overlay by the trigger; keep that fallback so the
  // dialog role the popover takes on is not unnamed, and leave an explicit label alone.
  const name = labelledBy ?? (props['aria-label'] ? undefined : overlay?.triggerId);
  const presets = overlay?.presets;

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
    >
      {children as ReactNode}
      {presets?.length ? (
        <RACColorSwatchPicker
          aria-label={overlay?.presetsLabel}
          value={overlay?.color}
          onChange={(next) => {
            if (next) overlay?.setColor(toColor(next));
          }}
          data-rdk-part={markedName('rdk-color__swatches')}
          className='rdk-color__swatches'
        >
          {presets.map((preset) => (
            <RACColorSwatchPickerItem
              key={preset.value}
              color={preset.value}
              data-rdk-part={markedName('rdk-color__swatch-item')}
              data-rdk-focus='control'
              className='rdk-color__swatch-item'
            >
              <RACColorSwatch className='rdk-color__swatch' />
              {preset.label ? <span className='rdk-color__swatch-label'>{preset.label}</span> : null}
            </RACColorSwatchPickerItem>
          ))}
        </RACColorSwatchPicker>
      ) : null}
    </RPopover.Root>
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
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-color__swatch-item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/** Three groups, three spacing steps: the colour, the numbers, the presets. */
const Group = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ColorPickerGroup(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-color__group')}
      className={cx('rdk-color__group', className)}
      {...props}
    />
  );
});

/* ── the two readouts: what this colour is, and what it costs on the page ──────────── */

function rgbOf(value: string): [number, number, number] | null {
  const text = value.trim().toLowerCase();
  const hex = text.startsWith('#') ? text.slice(1) : text;
  if (/^[0-9a-f]{6}$/.test(hex)) {
    return [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16)) as [number, number, number];
  }
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return [0, 1, 2].map((index) => parseInt(hex[index]! + hex[index]!, 16)) as [number, number, number];
  }
  const rgb = text.match(/rgba?\(([^)]+)\)/);
  if (rgb) {
    const parts = rgb[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length >= 3 && parts.slice(0, 3).every((part) => Number.isFinite(part))) {
      return [parts[0]!, parts[1]!, parts[2]!];
    }
  }
  return null;
}

const toLinear = (channel: number): number => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

function luminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** sRGB to OKLCH, forty lines instead of a colour library the package would have to ship. */
export function toOklch(rgb: [number, number, number]): { l: number; c: number; h: number } {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(bb, a) * 180) / Math.PI;
  return { l: lightness, c: Math.hypot(a, bb), h: hue < 0 ? hue + 360 : hue };
}

interface ReadoutProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  /** Defaults to the picker's own colour, so a caller does not have to thread a render prop. */
  color?: Color;
}

/** The colour in the system's own language. Read-only: the field above it is the editable one. */
const Value = forwardRef<HTMLSpanElement, ReadoutProps>(function ColorPickerValue(
  { color, className, ...props },
  ref,
) {
  const fromContext = useContext(OverlayContext)?.color;
  const current = color ?? fromContext;
  const rgb = current ? rgbOf(current.toString('hex')) : null;
  const text = rgb
    ? (() => {
        const { l, c, h } = toOklch(rgb);
        return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)})`;
      })()
    : '—';
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-color__value')}
      className={cx('rdk-color__value', className)}
      {...props}
    >
      {text}
    </span>
  );
});

/**
 * The pair a theme author is actually judging, computed here: this colour against the page. No token
 * lookup and no dependency — relative luminance is fifteen lines, and the thresholds are WCAG's.
 */
const Contrast = forwardRef<HTMLSpanElement, ReadoutProps>(function ColorPickerContrast(
  { color, className, ...props },
  ref,
) {
  const fromContext = useContext(OverlayContext)?.color;
  const current = color ?? fromContext;
  const [canvas, setCanvas] = useState<string>('');
  const localRef = useRef<HTMLSpanElement | null>(null);

  const setRefs = useCallback(
    (node: HTMLSpanElement | null) => {
      localRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  useEffect(() => {
    const node = localRef.current;
    if (!node) return;
    setCanvas(getComputedStyle(node).getPropertyValue('--rdk-color-bg-canvas').trim());
  }, []);

  const foreground = current ? rgbOf(current.toString('hex')) : null;
  const background = canvas ? rgbOf(canvas) : null;
  const ratio = foreground && background ? contrastRatio(foreground, background) : null;
  const verdict = ratio === null ? null : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'fails';

  return (
    <span
      ref={setRefs}
      data-rdk-part={markedName('rdk-color__contrast')}
      data-verdict={verdict === 'fails' ? 'fail' : verdict ? 'pass' : undefined}
      className={cx('rdk-color__contrast', className)}
      {...props}
    >
      <b>{ratio === null ? '—' : `${ratio.toFixed(2)}:1`}</b>
      <span>{verdict ?? 'on canvas'}</span>
    </span>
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
  Group,
  Value,
  Contrast,
};
