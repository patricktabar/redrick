import {
  Button as RACButton,
  DateInput as RACDateInput,
  DateRangePicker as RACDateRangePicker,
  DateRangePickerStateContext,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Text as RACText,
  type ButtonProps,
  type DateInputProps,
  type DateRangePickerProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef, useContext, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import type { ControlSize } from '../../lib/types.ts';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import '../date-field/date-field.css';
import '../date-picker/date-picker.css';
import './date-range-picker.css';
import { IconCalendar } from '../../lib/icons.tsx';

const Root = forwardRef<HTMLDivElement, DateRangePickerProps<DateValue> & { size?: ControlSize }>(
  function DateRangePickerRoot({ className, size = 'md', ...props }, ref) {
    return (
      <RACDateRangePicker
        ref={ref}
        data-size={size}
        data-rdk-part={markedName('rdk-daterange')}
        className={(renderProps) =>
          cx('rdk-datepicker', 'rdk-daterange', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      />
    );
  },
);

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DateRangePickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-date__label')}
      className={cx('rdk-date__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function DateRangePickerGroup({ className, ...props }, ref) {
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

const StartInput = forwardRef<HTMLDivElement, DateInputProps>(function DateRangePickerStart(
  { className, ...props },
  ref,
) {
  return (
    <RACDateInput
      ref={ref}
      slot='start'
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

const EndInput = forwardRef<HTMLDivElement, DateInputProps>(function DateRangePickerEnd({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      slot='end'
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

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DateRangePickerSegment(
  { className, ...props },
  ref,
) {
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

const ButtonSlot = forwardRef<HTMLButtonElement, ButtonProps>(function DateRangePickerButton(
  { className, ...props },
  ref,
) {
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

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function DateRangePickerPopover({ className, ...props }, ref) {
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

export interface DatePreset {
  id: string;
  label: ReactNode;
  start: DateValue;
  end: DateValue;
}

/**
 * Chips that jump to a range. A preset is a product decision — "this month" means a calendar month,
 * "last 7 days" means seven — so the ranges are passed in rather than computed here. Place it inside
 * `<DateRangePicker.Popover>`, above the calendar.
 */
const Presets = forwardRef<HTMLDivElement, { className?: string; presets: DatePreset[]; label?: string }>(
  function DateRangePickerPresets({ className, presets, label = 'Quick ranges', ...props }, ref) {
    const state = useContext(DateRangePickerStateContext);
    if (!state) return null;
    const { start, end } = state.value;
    return (
      <div
        ref={ref}
        role='group'
        aria-label={label}
        data-rdk-part={markedName('rdk-daterange__presets')}
        className={cx('rdk-daterange__presets', className)}
        {...props}
      >
        {presets.map((preset) => {
          const active = Boolean(start && end && start.compare(preset.start) === 0 && end.compare(preset.end) === 0);
          return (
            <button
              key={preset.id}
              type='button'
              {...part('rdk-daterange__preset')}
              data-rdk-focus='control'
              aria-pressed={active}
              onClick={() => {
                state.setValue({ start: preset.start, end: preset.end });
                state.close();
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    );
  },
);

const Description = forwardRef<HTMLElement, TextProps>(function DateRangePickerDescription(
  { className, ...props },
  ref,
) {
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

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DateRangePickerError({ className, ...props }, ref) {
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

const Separator = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>>(function DateRangePickerSeparator(
  { className, children, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-daterange__separator', className)}
      aria-hidden='true'
      {...props}
    >
      {children ?? '–'}
    </span>
  );
});

export const DateRangePicker = {
  Root,
  Label,
  Group,
  StartInput,
  Separator,
  EndInput,
  Segment,
  Button: ButtonSlot,
  Popover,
  Presets,
  Description,
  Error,
};
