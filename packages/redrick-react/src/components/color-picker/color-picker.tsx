import {
  Button as RACButton,
  ColorArea as RACColorArea,
  ColorPicker as RACColorPicker,
  ColorSlider as RACColorSlider,
  ColorSwatch as RACColorSwatch,
  ColorSwatchPicker as RACColorSwatchPicker,
  ColorSwatchPickerItem as RACColorSwatchPickerItem,
  ColorThumb as RACColorThumb,
  Label as RACLabel,
  SliderTrack as RACSliderTrack,
  type ButtonProps,
  type ColorAreaProps,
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
  type CSSProperties,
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
export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

/**
 * A swatch the caller hands us, carrying the identity of the token it came from.
 *
 * The colour alone is enough to paint a square; the token is what lets the picker say *which* token
 * the current value is, group nine steps under the ramp they belong to, and — the part no generic
 * colour picker can do — tell the user when their choice is not a token at all.
 */
export interface TokenSwatch {
  /** Any CSS colour the field accepts: hex is the one the generator emits. */
  value: string;
  /** `color.accent.9`. Optional: a swatch can be a plain colour with a label. */
  token?: string;
  /** `accent`. Swatches sharing a ramp are grouped under it, in insertion order. */
  ramp?: string;
  /** 9, for ordering and for the label when none is given. */
  step?: number;
  /** Overrides the label derived from step and token. */
  label?: string;
}

interface Overlay {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  triggerId: string;
  inputId: string;
  swatches?: TokenSwatch[];
  swatchesLabel: string;
  maxSwatches?: number;
  format: ColorFormat;
  formats: ColorFormat[];
  setFormat: (format: ColorFormat) => void;
  alpha: boolean;
  alphaLabel: string;
  formatLabel: string;
  formatControl: 'select' | 'switch';
  color: Color;
  setColor: (color: Color) => void;
}

const toColor = (input: string | Color): Color => (typeof input === 'string' ? parseColorString(input) : input);

const OverlayContext = createContext<Overlay | null>(null);

const Root = ({
  className,
  children,
  swatches,
  swatchesLabel = 'Swatches',
  maxSwatches,
  format = 'hex',
  formats,
  alpha = false,
  alphaLabel = 'Alpha',
  formatLabel = 'Format',
  formatControl = 'select',
  defaultValue,
  value,
  onChange,
  ...props
}: Omit<ColorPickerProps, 'value' | 'defaultValue'> & {
  className?: string;
  /** A `Color` or any string `parseColor` understands, so a consumer holding hex does not parse it here. */
  value?: Color | string;
  defaultValue?: Color | string;
  swatches?: TokenSwatch[];
  swatchesLabel?: string;
  /** How many swatches the panel may show. Beyond it, the rest are counted on one muted line. */
  maxSwatches?: number;
  /** How the field writes the colour, and the format it starts in. */
  format?: ColorFormat;
  /**
   * The formats the user may switch between. One entry (the default) renders no switch; two or more
   * put a row above the field. The colour is the same object either way — the format is a view.
   */
  formats?: ColorFormat[];
  /** Turns on the alpha channel: the field writes `/ a`, the popover grows an alpha track. */
  alpha?: boolean;
  /** The alpha track's name, for a product that does not speak English. */
  alphaLabel?: string;
  /** The format control's name, same reason. */
  formatLabel?: string;
  /**
   * How the user picks a format. `select` keeps the field on one row and hides the four options behind
   * one click; `switch` spends a row to show all four at once. Both write the same value.
   */
  formatControl?: 'select' | 'switch';
}) => {
  const [isOpen, setOpen] = useState(false);
  const available = useMemo(() => (formats?.length ? formats : [format]), [formats, format]);
  const [activeFormat, setFormat] = useState<ColorFormat>(format);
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
  const inputId = useId();
  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
  }, []);
  const overlay = useMemo(
    () => ({
      isOpen,
      setOpen,
      triggerRef,
      registerTrigger,
      triggerId,
      inputId,
      swatches,
      swatchesLabel,
      maxSwatches,
      format: available.includes(activeFormat) ? activeFormat : (available[0] ?? format),
      formats: available,
      setFormat,
      alpha,
      alphaLabel,
      formatLabel,
      formatControl,
      color,
      setColor,
    }),
    [
      isOpen,
      registerTrigger,
      triggerId,
      inputId,
      available,
      activeFormat,
      swatches,
      swatchesLabel,
      maxSwatches,
      format,
      alpha,
      alphaLabel,
      formatLabel,
      formatControl,
      color,
      setColor,
    ],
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
  const overlay = useContext(OverlayContext);
  return (
    <RACLabel
      ref={ref}
      htmlFor={props.htmlFor ?? overlay?.inputId}
      data-rdk-part={markedName('rdk-color__label')}
      className={cx('rdk-color__label', 'rdk-label--md', className)}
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
      data-rdk-sheen='true'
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
  const all = overlay?.swatches;
  // A cap, because a ramp with twelve steps plus a neutral ladder turns a popover into a colour chart.
  const swatches = all?.slice(0, overlay?.maxSwatches ?? all.length);
  const hidden = (all?.length ?? 0) - (swatches?.length ?? 0);
  const current = overlay?.color.toString('hex').toLowerCase() ?? '';

  // One line under the swatches: the token this value *is*, or the plain truth that it is none.
  // A translucent colour is not a token even when its hex matches one: what you see is the composite.
  const opaque = (overlay?.color.getChannelValue('alpha') ?? 1) === 1;
  const matched = (opaque ? swatches : undefined)?.find((swatch) => {
    try {
      return toColor(swatch.value).toString('hex').toLowerCase() === current;
    } catch {
      return false;
    }
  });
  const ramps = swatches ? [...new Set(swatches.map((swatch) => swatch.ramp ?? ''))] : [];
  const namedRamps = ramps.filter(Boolean);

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
      {overlay?.alpha ? (
        <Group>
          <span className='rdk-color__group-label'>
            alpha · {Math.round(overlay.color.getChannelValue('alpha') * 100)}%
          </span>
          <Slider
            channel='alpha'
            aria-label={overlay.alphaLabel}
            data-channel='alpha'
            className='rdk-color__slider--alpha'
          >
            <SliderTrack>
              <Thumb />
            </SliderTrack>
          </Slider>
        </Group>
      ) : null}
      {swatches?.length ? (
        <div
          className='rdk-color__swatches-group'
          data-rdk-part={markedName('rdk-color__swatches-group')}
        >
          {/* An eyebrow, because a strip of squares with numbers on it does not say what it is. One named
              ramp names itself; two named ramps name themselves and an eyebrow above them would only
              repeat the word twice. Unnamed swatches fall back to the caller's label. */}
          {namedRamps.length <= 1 && ramps.length <= 1 ? (
            <span
              className='rdk-color__eyebrow'
              data-rdk-part={markedName('rdk-color__eyebrow')}
            >
              {namedRamps[0] ?? overlay?.swatchesLabel}
            </span>
          ) : null}
          {ramps.map((ramp) => (
            <div
              key={ramp || 'free'}
              className='rdk-color__ramp'
              data-rdk-part={markedName('rdk-color__ramp')}
              data-ramp={ramp || undefined}
            >
              {/* One ramp does not need naming: the field above it already says which colour this is. */}
              {ramp && ramps.length > 1 ? <span className='rdk-color__ramp-label'>{ramp}</span> : null}
              <RACColorSwatchPicker
                aria-label={ramp ? `${overlay?.swatchesLabel}: ${ramp}` : overlay?.swatchesLabel}
                value={overlay?.color}
                onChange={(next) => {
                  if (next) overlay?.setColor(toColor(next));
                }}
                data-rdk-part={markedName('rdk-color__swatches')}
                className='rdk-color__swatches'
              >
                {swatches
                  .filter((swatch) => (swatch.ramp ?? '') === ramp)
                  .map((swatch) => (
                    <SwatchItem
                      key={swatch.token ?? swatch.value}
                      swatch={swatch}
                    />
                  ))}
              </RACColorSwatchPicker>
            </div>
          ))}
          <p
            className='rdk-color__match'
            data-rdk-part={markedName('rdk-color__match')}
            data-match={matched ? 'token' : 'free'}
          >
            {matched ? (matched.token ?? matched.label ?? 'token') : 'not a token — free value'}
            {hidden > 0 ? <span className='rdk-color__more'> · +{hidden}</span> : null}
          </p>
        </div>
      ) : null}
    </RPopover.Root>
  );
});

function SwatchItem({ swatch }: { swatch: TokenSwatch }) {
  const label = swatch.label ?? (swatch.step !== undefined ? `${swatch.step}` : undefined);
  return (
    <RACColorSwatchPickerItem
      color={swatch.value}
      data-rdk-part={markedName('rdk-color__swatch-item')}
      data-rdk-focus='control'
      data-token={swatch.token}
      className='rdk-color__swatch-item'
      aria-label={swatch.token ?? swatch.label ?? swatch.value}
    >
      <RACColorSwatch className='rdk-color__swatch' />
      {label ? <span className='rdk-color__swatch-label'>{label}</span> : null}
    </RACColorSwatchPickerItem>
  );
}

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

/**
 * A field that writes one format and reads several.
 *
 * React Aria's `ColorField` is hex-only by construction — `channel` switches it to a single channel of
 * a colour space, not to a format — so a picker that speaks `rgb()`, `hsl()` and `oklch()` cannot use
 * it. What is kept from it is the shape: a label, an input, an invalid state. What is added is the
 * parser: whatever the user types is parsed on the way in, and the colour is written back out in the
 * format the caller chose.
 */
const Field = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ColorPickerField(
  { className, children, ...props },
  ref,
) {
  const overlay = useContext(OverlayContext);
  const formats = overlay?.formats ?? [];
  const format = overlay?.format ?? 'hex';
  const control = overlay?.formatControl ?? 'select';
  const label = (option: ColorFormat): string => (option === 'oklch' ? 'OKLCH' : option.toUpperCase());

  // Both controls live in the field, because the field is where the format is: no separate part to
  // forget, and no way to show a format control that writes something else. The consumer picks which
  // one, because they are different bargains — one row of space against one click of discovery.
  const chooser = formats.length > 1 && (
    <>
      {control === 'switch' ? (
        <div
          role='group'
          aria-label={overlay?.formatLabel}
          data-rdk-part={markedName('rdk-color__formats')}
          className='rdk-color__formats'
        >
          {formats.map((option) => (
            <button
              key={option}
              type='button'
              aria-pressed={option === format}
              data-rdk-part={markedName('rdk-color__format')}
              data-rdk-focus='control'
              data-active={option === format ? 'true' : undefined}
              className='rdk-color__format'
              onClick={(event) => {
                event.preventDefault();
                overlay?.setFormat(option);
              }}
            >
              {label(option)}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );

  const select = formats.length > 1 && control === 'select' && (
    <span className='rdk-color__format-select'>
      <select
        aria-label={overlay?.formatLabel}
        value={format}
        data-rdk-sheen='true'
        data-rdk-part={markedName('rdk-color__format-select-input')}
        data-rdk-focus='control'
        className='rdk-color__format-select-input'
        onChange={(event) => overlay?.setFormat(event.target.value as ColorFormat)}
      >
        {formats.map((option) => (
          <option
            key={option}
            value={option}
          >
            {label(option)}
          </option>
        ))}
      </select>
    </span>
  );

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-color__field')}
      className={cx('rdk-color__field', className)}
      {...props}
    >
      {chooser}
      <div
        className='rdk-color__field-row'
        data-rdk-part={markedName('rdk-color__field-row')}
      >
        {children}
        {select}
      </div>
    </div>
  );
});

const FieldInput = forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'className' | 'style'> & { className?: string; style?: CSSProperties }
>(function ColorPickerFieldInput({ className, onChange, onFocus, onBlur, ...props }, ref) {
  const overlay = useContext(OverlayContext);
  const color = overlay?.color;
  const format = overlay?.format ?? 'hex';
  const alpha = overlay?.alpha ?? false;
  const written = color ? writeColor(color, format, alpha) : '';
  // The draft is the user's text while the caret is inside; with no draft the colour is the source of
  // truth, so dragging the area rewrites the field and blurring throws the draft away.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? written;

  const parsed = parseColorInput(text, alpha);
  const invalid = text.trim().length > 0 && parsed === null;

  return (
    <input
      ref={ref}
      id={overlay?.inputId}
      type='text'
      spellCheck={false}
      autoComplete='off'
      aria-invalid={invalid || undefined}
      value={text}
      onFocus={(event) => {
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setDraft(null);
        onBlur?.(event);
      }}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        const colour = parseColorInput(next, alpha);
        if (colour) overlay?.setColor(colour);
        onChange?.(event);
      }}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-color__input')}
      data-format={format}
      data-invalid={invalid || undefined}
      className={cx('rdk-color__input', className)}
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

/* ── formats: what the field can read, and how it writes one of them ───────────────── */

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Oklab to linear sRGB: the inverse of `toOklch`, so `oklch()` is a format we can read. */
function fromOklch(l: number, c: number, h: number): [number, number, number] {
  const radians = (h * Math.PI) / 180;
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const bb = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
  const encode = (channel: number): number => {
    const v = clamp01(channel);
    const srgb = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(clamp01(srgb) * 255);
  };
  return [encode(r), encode(g), encode(bb)];
}

/**
 * One parser for every format the field accepts. React Aria's `parseColor` covers hex, `rgb()` and
 * `hsl()`; `oklch()` is converted here to `rgb()` before it is handed over, which keeps the colour
 * object identical whichever way the value was typed.
 */
export function parseColorInput(text: string, alpha = false): Color | null {
  const value = text.trim().toLowerCase();
  if (!value) return null;

  const oklch = value.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const [channels, alphaPart] = oklch[1]!.split('/');
    const parts = channels!
      .trim()
      .split(/\s+/)
      .map((part) => Number.parseFloat(part));
    if (parts.length < 3 || parts.slice(0, 3).some((part) => !Number.isFinite(part))) return null;
    const [r, g, b] = fromOklch(parts[0]!, parts[1]!, parts[2]!);
    const a = alphaPart ? Number.parseFloat(alphaPart) : alpha ? 1 : 1;
    if (!Number.isFinite(a)) return null;
    try {
      return parseColorString(alpha || alphaPart ? `rgba(${r}, ${g}, ${b}, ${clamp01(a)})` : `rgb(${r}, ${g}, ${b})`);
    } catch {
      return null;
    }
  }

  // React Aria's parser reads hex and rgb() only, so hsl() is converted here for the same reason
  // oklch() is: the colour object must be identical whichever format was typed.
  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const [channels, alphaPart] = hsl[1]!.split('/');
    const parts = channels!
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number.parseFloat);
    if (parts.length < 3 || parts.slice(0, 3).some((part) => !Number.isFinite(part))) return null;
    const [r, g, b] = fromHsl(parts[0]!, parts[1]!, parts[2]!);
    const raw = alphaPart ? Number.parseFloat(alphaPart) : (parts[3] ?? 1);
    if (!Number.isFinite(raw)) return null;
    try {
      return parseColorString(`rgba(${r}, ${g}, ${b}, ${clamp01(raw)})`);
    } catch {
      return null;
    }
  }

  // React Aria reads rgb() only with commas; the field writes the modern space-and-slash form, so it
  // is normalised here rather than written in a syntax we cannot read back.
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const [channels, alphaPart] = rgb[1]!.split('/');
    const parts = channels!
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number.parseFloat);
    if (parts.length < 3 || parts.slice(0, 3).some((part) => !Number.isFinite(part))) return null;
    // `rgba(r, g, b, a)` puts the alpha fourth; `rgb(r g b / a)` puts it after the slash.
    const raw = alphaPart ? Number.parseFloat(alphaPart) : (parts[3] ?? 1);
    if (!Number.isFinite(raw)) return null;
    try {
      return parseColorString(`rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${clamp01(raw)})`);
    } catch {
      return null;
    }
  }

  if (!/^#([0-9a-f]{3,8})$/.test(value)) return null;
  try {
    return parseColorString(value);
  } catch {
    return null;
  }
}

/** HSL, percentages and degrees, to 0..255. */
function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const saturation = clamp01(s / 100);
  const lightness = clamp01(l / 100);
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const hue = (((h % 360) + 360) % 360) / 60;
  const x = chroma * (1 - Math.abs((hue % 2) - 1));
  const [r1, g1, b1] =
    hue < 1
      ? [chroma, x, 0]
      : hue < 2
        ? [x, chroma, 0]
        : hue < 3
          ? [0, chroma, x]
          : hue < 4
            ? [0, x, chroma]
            : hue < 5
              ? [x, 0, chroma]
              : [chroma, 0, x];
  const m = lightness - chroma / 2;
  return [r1!, g1!, b1!].map((channel) => Math.round(clamp01(channel + m) * 255)) as [number, number, number];
}

/** Takes a 0..1 channel, writes two hex digits. */
const hex2 = (value: number): string =>
  Math.round(clamp01(value) * 255)
    .toString(16)
    .padStart(2, '0');

/** The colour in the format the caller asked for, with the alpha channel only when it is enabled. */
export function writeColor(color: Color, format: ColorFormat, alpha: boolean): string {
  /*
   * Read RGB from a colour that has been asked for RGB. `getChannelValue('red')` throws
   * "Unsupported color channel: red" on a colour living in hsl, hsb or oklch — which is exactly what the
   * area hands back once the picker is not in rgb, and what made dragging the handle crash the story.
   */
  const rgb = color.toFormat('rgb');
  const [r, g, b] = (['red', 'green', 'blue'] as const).map((channel) => rgb.getChannelValue(channel) / 255) as [
    number,
    number,
    number,
  ];
  const a = color.getChannelValue('alpha');
  const withAlpha = alpha && a < 1;
  const suffix = withAlpha ? ` / ${Number(a.toFixed(2))}` : '';

  switch (format) {
    case 'rgb':
      return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)}${suffix})`;
    case 'hsl': {
      const hsl = color.toFormat('hsl');
      const hue = Math.round(hsl.getChannelValue('hue'));
      const saturation = Math.round(hsl.getChannelValue('saturation'));
      const lightness = Math.round(hsl.getChannelValue('lightness'));
      return `hsl(${hue} ${saturation}% ${lightness}%${suffix})`;
    }
    case 'oklch': {
      const { l, c, h } = toOklch([r * 255, g * 255, b * 255]);
      return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)}${suffix})`;
    }
    default:
      return `#${hex2(r)}${hex2(g)}${hex2(b)}${withAlpha ? hex2(a) : ''}`;
  }
}

/** The row the two readouts sit in: the value shrinks, the verdict does not. */
const Readouts = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ColorPickerReadouts(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-color__readouts')}
      className={cx('rdk-color__readouts', className)}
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
    const parts = rgb[1]!
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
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
const Value = forwardRef<HTMLSpanElement, ReadoutProps>(function ColorPickerValue({ color, className, ...props }, ref) {
  const overlay = useContext(OverlayContext);
  const current = color ?? overlay?.color;
  const rgb = current ? rgbOf(current.toString('hex')) : null;
  // The reader says what the field does not: OKLCH normally, the hex when the field already writes OKLCH.
  const text = !rgb
    ? '—'
    : overlay?.format === 'oklch'
      ? `#${(current ?? toColor('#000000')).toString('hex').replace('#', '').toLowerCase()}`
      : (() => {
          const { l, c, h } = toOklch(rgb);
          return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)})`;
        })();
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

  const raw = current ? rgbOf(current.toString('hex')) : null;
  const background = canvas ? rgbOf(canvas) : null;
  const alpha = current ? current.getChannelValue('alpha') : 1;
  // A translucent colour has no ratio of its own: it has the ratio of the colour it becomes on the
  // canvas. Measuring the raw channels would report a figure nobody can see.
  const foreground =
    raw && background && alpha < 1
      ? (raw.map((channel, index) => channel * alpha + background![index]! * (1 - alpha)) as [number, number, number])
      : raw;
  const ratio = foreground && background ? contrastRatio(foreground, background) : null;
  const verdict = ratio === null ? null : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'fails';

  return (
    <span
      ref={setRefs}
      data-rdk-part={markedName('rdk-color__contrast')}
      data-verdict={verdict === 'fails' ? 'fail' : verdict ? 'pass' : undefined}
      data-composited={alpha < 1 ? 'true' : undefined}
      className={cx('rdk-color__contrast', className)}
      {...props}
    >
      <b>{ratio === null ? '—' : `${ratio.toFixed(2)}:1`}</b>
      <span>
        {verdict ?? 'on canvas'}
        {alpha < 1 ? ' · composited' : ''}
      </span>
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
  Readouts,
  Value,
  Contrast,
};
