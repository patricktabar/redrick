import {
  Button as RACButton,
  ComboBox as RACComboBox,
  Group as RACGroup,
  Input as RACInput,
  Label as RACLabel,
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  type ButtonProps,
  type ComboBoxProps,
  type GroupProps,
  type InputProps,
  type LabelProps,
  type ListBoxItemProps,
  type ListBoxProps,
  type PopoverProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './combo-box.css';

const Root = forwardRef<HTMLDivElement, ComboBoxProps<object>>(function ComboBoxRoot({ className, ...props }, ref) {
  return (
    <RACComboBox
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function ComboBoxLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-combobox__label', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function ComboBoxGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLInputElement, InputProps>(function ComboBoxInput({ className, ...props }, ref) {
  return (
    <RACInput
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Toggle = forwardRef<HTMLButtonElement, ButtonProps>(function ComboBoxToggle({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox__toggle', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <svg
        viewBox='0 0 12 12'
        width='10'
        height='10'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.5'
        aria-hidden='true'
      >
        <path
          d='M2.5 4.5 6 8l3.5-3.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </RACButton>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function ComboBoxPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      className={(renderProps) =>
        cx('rdk-combobox__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, ListBoxProps<object>>(function ComboBoxList({ className, ...props }, ref) {
  return (
    <RACListBox
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, ListBoxItemProps>(function ComboBoxItem({ className, ...props }, ref) {
  return (
    <RACListBoxItem
      ref={ref}
      className={(renderProps) =>
        cx('rdk-combobox__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const ComboBox = { Root, Label, Group, Input, Toggle, Popover, List, Item };
export type { ComboBoxProps };
