import {
  ToggleButton as RACToggleButton,
  ToggleButtonGroup as RACToggleButtonGroup,
  type ToggleButtonGroupProps,
  type ToggleButtonProps,
} from 'react-aria-components';
import { forwardRef, useRef, useState, type CSSProperties, type Key } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { useSlidingIndicator } from '../../lib/use-sliding-indicator.ts';
import { useLocale } from 'react-aria-components';
import './segmented-control.css';

export interface SegmentedControlProps extends Omit<ToggleButtonGroupProps, 'className' | 'orientation'> {
  /** `sm` 26px, `md` 32px, `lg` 38px — the same ladder as the other controls. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Root = forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(
  { className, children, size = 'md', onSelectionChange, ...props },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { direction } = useLocale();
  // An uncontrolled group does not re-render its parent on selection, and the indicator has to move.
  const initial = props.selectedKeys ?? props.defaultSelectedKeys;
  const [selection, setSelection] = useState<Key[] | undefined>(() => (initial ? [...initial] : undefined));
  const indicatorRef = useSlidingIndicator({
    containerRef,
    activeSelector: '[aria-pressed="true"], [data-selected="true"]',
    dependency: selection,
    direction: direction === 'rtl' ? 'rtl' : 'ltr',
    // A filled thumb is resized, not stretched: `scaleX` would flatten its corners.
    strategy: 'size',
  });

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-rdk-part={markedName('rdk-segmented')}
      className={cx('rdk-segmented', className)}
      data-size={size}
    >
      <RACToggleButtonGroup
        {...props}
        onSelectionChange={(keys) => {
          setSelection([...keys]);
          onSelectionChange?.(keys);
        }}
        {...part('rdk-segmented__group')}
      >
        {(renderProps) => (
          <>
            <span
              ref={indicatorRef}
              {...part('rdk-segmented__indicator')}
              aria-hidden='true'
              style={{ '--rdk-segmented-count': 1 } as CSSProperties}
            />
            {typeof children === 'function' ? children(renderProps) : children}
          </>
        )}
      </RACToggleButtonGroup>
    </div>
  );
});

export type SegmentedControlItemProps = ToggleButtonProps;

const Item = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(function SegmentedControlItem(
  { className, ...props },
  ref,
) {
  return (
    <RACToggleButton
      ref={ref}
      {...props}
      data-rdk-part={markedName('rdk-segmented__item')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-segmented__item', typeof className === 'function' ? className(renderProps) : className)
      }
    />
  );
});

export const SegmentedControl = { Root, Item };
export type { ToggleButtonGroupProps };
