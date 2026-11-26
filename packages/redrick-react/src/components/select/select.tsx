import {
  Button as RACButton,
  Label as RACLabel,
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  Select as RACSelect,
  SelectValue as RACSelectValue,
  Separator as RACSeparator,
  type ButtonProps,
  type LabelProps,
  type ListBoxItemProps,
  type ListBoxProps,
  type PopoverProps,
  type SelectProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './select.css';

export type SelectSize = 'sm' | 'md';

const Root = forwardRef<HTMLDivElement, SelectProps<object> & { size?: SelectSize }>(function SelectRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACSelect
      ref={ref}
      className={(renderProps) =>
        cx('rdk-select', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function SelectLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-select__label', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function SelectTrigger(
  { className, children, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-select__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {typeof children === 'function' ? children(renderProps) : children}
          <span
            className='rdk-select__caret'
            aria-hidden='true'
          >
            <svg
              viewBox='0 0 12 12'
              width='10'
              height='10'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.5'
            >
              <path
                d='M2.5 4.5 6 8l3.5-3.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          </span>
        </>
      )}
    </RACButton>
  );
});

const Value = forwardRef<HTMLSpanElement, { className?: string; children?: ReactNode }>(function SelectValue(
  { className, ...props },
  ref,
) {
  return (
    <RACSelectValue
      ref={ref}
      className={cx('rdk-select__value', className)}
      {...props}
    />
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function SelectPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      className={(renderProps) =>
        cx('rdk-select__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, ListBoxProps<object>>(function SelectList({ className, ...props }, ref) {
  return (
    <RACListBox
      ref={ref}
      className={(renderProps) =>
        cx('rdk-select__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, ListBoxItemProps>(function SelectItem({ className, ...props }, ref) {
  return (
    <RACListBoxItem
      ref={ref}
      className={(renderProps) =>
        cx('rdk-select__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const SectionSeparator = forwardRef<HTMLDivElement, { className?: string }>(function SelectSeparator(
  { className, ...props },
  ref,
) {
  return (
    <RACSeparator
      ref={ref}
      className={cx('rdk-select__separator', className)}
      {...props}
    />
  );
});

export const Select = { Root, Label, Trigger, Value, Popover, List, Item, Separator: SectionSeparator };
export type { SelectProps };
