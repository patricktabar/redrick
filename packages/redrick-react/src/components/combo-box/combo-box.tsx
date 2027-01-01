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
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './combo-box.css';
import { IconChevronDown } from '../../lib/icons.tsx';
import {
  MultiComboBoxGroup,
  MultiComboBoxInput,
  MultiComboBoxLabel,
  MultiComboBoxList,
  MultiComboBoxPopover,
  MultiComboBoxRoot,
  MultiComboBoxTags,
  useMultiComboBox,
  type MultiComboBoxItem,
  type MultiComboBoxRootProps,
} from './multi-combo-box.tsx';

export type RedrickComboBoxProps =
  | (Omit<ComboBoxProps<object>, 'selectionMode'> & {
      size?: ControlSize;
      shape?: FieldShape;
      surface?: FieldSurface;
      selectionMode?: 'single';
    })
  | (MultiComboBoxRootProps & {
      selectionMode: 'multiple';
      size?: ControlSize;
      shape?: FieldShape;
      surface?: FieldSurface;
    });

const Root = forwardRef<HTMLDivElement, RedrickComboBoxProps>(function ComboBoxRoot(props, ref) {
  const { size = 'md', shape = 'rounded', surface = 'solid' } = props;
  if (props.selectionMode === 'multiple') {
    const { selectionMode: _ignored, size: _size, shape: _shape, surface: _surface, ...multi } = props;
    return (
      <MultiComboBoxRoot
        ref={ref}
        size={size}
        shape={shape}
        surface={surface}
        {...multi}
      />
    );
  }
  const { className, size: _size, shape: _shape, surface: _surface, selectionMode: _ignored, ...props_ } = props;
  return (
    <FieldAxesProvider
      shape={shape}
      surface={surface}
    >
      <RACComboBox
        ref={ref}
        data-rdk-part={markedName('rdk-combobox')}
        className={(renderProps) => {
          const resolved = typeof className === 'function' ? className(renderProps) : className;
          return cx('rdk-combobox', resolved);
        }}
        data-size={size}
        data-shape={shape}
        data-surface={surface}
        {...props_}
      />
    </FieldAxesProvider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function ComboBoxLabel({ className, ...props }, ref) {
  const multi = useMultiComboBox();
  if (multi) {
    return (
      <MultiComboBoxLabel
        ref={ref}
        className={className}
        {...props}
      />
    );
  }
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-combobox__label')}
      className={cx('rdk-combobox__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function ComboBoxGroup({ className, ...props }, ref) {
  const multi = useMultiComboBox();
  const { surface } = useFieldAxes();
  if (multi) {
    return (
      <MultiComboBoxGroup
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...(props as { children?: ReactNode })}
      />
    );
  }
  return (
    <RACGroup
      ref={ref}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
      data-rdk-part={markedName('rdk-combobox__group')}
      data-rdk-focus='container'
      className={(renderProps) =>
        cx('rdk-combobox__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLInputElement, InputProps>(function ComboBoxInput({ className, ...props }, ref) {
  const multi = useMultiComboBox();
  if (multi) {
    return (
      <MultiComboBoxInput
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...(props as object)}
      />
    );
  }
  return (
    <RACInput
      ref={ref}
      data-rdk-part={markedName('rdk-combobox__input')}
      data-rdk-focus='control'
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
      data-rdk-part={markedName('rdk-combobox__toggle')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-combobox__toggle', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <IconChevronDown />
    </RACButton>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function ComboBoxPopover({ className, ...props }, ref) {
  const multi = useMultiComboBox();
  if (multi) {
    return (
      <MultiComboBoxPopover
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...(props as { children?: ReactNode })}
      >
        <MultiComboBoxList />
      </MultiComboBoxPopover>
    );
  }
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-combobox__popover')}
      className={(renderProps) =>
        cx('rdk-combobox__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, ListBoxProps<object>>(function ComboBoxList({ className, ...props }, ref) {
  const multi = useMultiComboBox();
  if (multi) {
    /* In multiple mode the popover owns the list: the options come from `items`, and the filter needs them as data. */
    return null;
  }
  return (
    <RACListBox
      ref={ref}
      data-rdk-part={markedName('rdk-combobox__list')}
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
      data-rdk-part={markedName('rdk-combobox__item')}
      className={(renderProps) =>
        cx('rdk-combobox__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const ComboBox = { Root, Label, Group, Tags: MultiComboBoxTags, Input, Toggle, Popover, List, Item };
export type { ComboBoxProps };
export type { MultiComboBoxItem };
export type { RedrickComboBoxProps as ComboBoxRootProps };
