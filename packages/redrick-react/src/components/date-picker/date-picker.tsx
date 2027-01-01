import {
  Button as RACButton,
  DateInput as RACDateInput,
  DatePicker as RACDatePicker,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Text as RACText,
  type ButtonProps,
  type DateInputProps,
  type DatePickerProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { createContext, forwardRef, useContext, useState } from 'react';
import type { ControlSize } from '../../lib/types.ts';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import '../date-field/date-field.css';
import './date-picker.css';
import { IconCalendar } from '../../lib/icons.tsx';

interface PickerContextValue {
  setDate: (date: DateValue) => void;
  close: () => void;
  presets?: DatePreset[];
}

const PickerContext = createContext<PickerContextValue | null>(null);

export interface DatePreset {
  label: string;
  value: DateValue;
}

const Root = forwardRef<
  HTMLDivElement,
  DatePickerProps<DateValue> & {
    size?: ControlSize;
    /**
     * Shortcuts that make sense for this field — "Today", "End of quarter". They are not a calendar
     * replacement: a preset is the answer to a question the user has already answered before.
     */
    presets?: DatePreset[];
  }
>(function DatePickerRoot(
  { className, size = 'md', presets, value, defaultValue, onChange, isOpen, onOpenChange, ...props },
  ref,
) {
  const [open, setOpen] = useState(false);
  // Seeded from defaultValue: the field mirrors the value so a preset can set it in an uncontrolled
  // field, and a mirror that starts empty would quietly discard the default the caller gave.
  const [mirrored, setMirrored] = useState<DateValue | null>(defaultValue ?? null);
  const controlled = value !== undefined;

  const applyDate = (date: DateValue | null) => {
    setMirrored(date);
    onChange?.(date);
  };

  return (
    <PickerContext.Provider value={{ setDate: (date) => applyDate(date), close: () => setOpen(false), presets }}>
      <RACDatePicker
        ref={ref}
        data-size={size}
        value={controlled ? value : mirrored}
        onChange={applyDate}
        isOpen={isOpen ?? open}
        onOpenChange={onOpenChange ?? setOpen}
        data-has-presets={presets?.length ? 'true' : undefined}
        data-rdk-part={markedName('rdk-datepicker')}
        className={(renderProps) =>
          cx('rdk-datepicker', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      />
    </PickerContext.Provider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DatePickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-date__label')}
      className={cx('rdk-date__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function DatePickerGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-date__group')}
      className={(renderProps) =>
        cx(
          'rdk-date__group',
          'rdk-datepicker__group',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLDivElement, DateInputProps>(function DatePickerInput({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      data-rdk-part={markedName('rdk-date__input')}
      className={(renderProps) =>
        cx(
          'rdk-date__input',
          'rdk-datepicker__input',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DatePickerSegment({ className, ...props }, ref) {
  return (
    <RACDateSegment
      ref={ref}
      data-rdk-part={markedName('rdk-date__segment')}
      className={(renderProps) =>
        cx('rdk-date__segment', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const ButtonSlot = forwardRef<HTMLButtonElement, ButtonProps>(function DatePickerButton({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      data-rdk-part={markedName('rdk-datepicker__button')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-datepicker__button', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <IconCalendar />
    </RACButton>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function DatePickerPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      data-rdk-part={markedName('rdk-datepicker__popover')}
      className={(renderProps) =>
        cx('rdk-datepicker__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DatePickerDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-date__hint')}
      className={cx('rdk-date__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DatePickerError({ className, ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      data-rdk-part={markedName('rdk-date__error')}
      className={(renderProps) =>
        cx('rdk-date__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/**
 * The shortcuts, laid out above the calendar. Each one sets the date and closes the popover: a preset
 * that leaves the calendar open asks the user to confirm what they just said.
 */
const Presets = forwardRef<HTMLDivElement, { presets?: DatePreset[]; className?: string }>(function DatePickerPresets(
  { presets, className },
  ref,
) {
  const ctx = useContext(PickerContext);
  const list = presets ?? ctx?.presets ?? [];
  if (!list.length) return null;
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-datepicker__presets')}
      className={cx('rdk-datepicker__presets', className)}
    >
      {list.map((preset) => (
        <button
          key={preset.label}
          type='button'
          {...part('rdk-datepicker__preset')}
          data-rdk-focus='control'
          onClick={() => {
            ctx?.setDate(preset.value);
            ctx?.close();
          }}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
});

export const DatePicker = {
  Root,
  Label,
  Group,
  Input,
  Segment,
  Button: ButtonSlot,
  Popover,
  Presets,
  Description,
  Error,
};
