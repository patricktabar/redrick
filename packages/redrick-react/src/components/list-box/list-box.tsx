import {
  Header as RACHeader,
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  ListBoxSection as RACListBoxSection,
  Separator as RACSeparator,
  type ListBoxItemProps,
  type ListBoxProps,
  type ListBoxSectionProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './list-box.css';

const Root = forwardRef<HTMLDivElement, ListBoxProps<object>>(function ListBoxRoot({ className, ...props }, ref) {
  return (
    <RACListBox
      ref={ref}
      data-rdk-part={markedName('rdk-listbox')}
      className={(renderProps) =>
        cx('rdk-listbox', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, ListBoxItemProps<object>>(function ListBoxItem(
  { className, children, textValue, ...props },
  ref,
) {
  return (
    <RACListBoxItem
      ref={ref}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      data-rdk-part={markedName('rdk-listbox__item')}
      className={(renderProps) =>
        cx('rdk-listbox__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          <span {...part('rdk-listbox__label')}>
            {typeof children === 'function' ? children(renderProps) : children}
          </span>
          {renderProps.isSelected ? (
            <span
              {...part('rdk-listbox__check')}
              aria-hidden='true'
            >
              ✓
            </span>
          ) : null}
        </>
      )}
    </RACListBoxItem>
  );
});

const Section = forwardRef<HTMLDivElement, ListBoxSectionProps<object>>(function ListBoxSection(
  { className, ...props },
  ref,
) {
  return (
    <RACListBoxSection
      ref={ref}
      data-rdk-part={markedName('rdk-listbox__section')}
      className={cx('rdk-listbox__section', className)}
      {...props}
    />
  );
});

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function ListBoxSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        data-rdk-part={markedName('rdk-listbox__section-header')}
        className={cx('rdk-listbox__section-header', className)}
        {...props}
      />
    );
  },
);

const Separator = forwardRef<HTMLDivElement, { className?: string }>(function ListBoxSeparator(
  { className, ...props },
  ref,
) {
  return (
    <RACSeparator
      ref={ref}
      data-rdk-part={markedName('rdk-listbox__separator')}
      className={cx('rdk-listbox__separator', className)}
      {...props}
    />
  );
});

export const ListBox = { Root, Item, Section, SectionHeader, Separator };
