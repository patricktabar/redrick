import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { useResizableSeparator } from '../../lib/resizable.ts';
import './split-view.css';

export interface SplitViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The first pane, as a percentage. Uncontrolled with `defaultSize`. */
  size?: number;
  defaultValue?: number;
  onSizeChange?: (size: number) => void;
  min?: number;
  max?: number;
  /** Accessible name for the handle. Required: a separator with no name is a mystery tab stop. */
  label: string;
  children: [React.ReactNode, React.ReactNode];
}

/**
 * Two panes and a handle. The handle is a real `separator`: it takes focus, announces its value, and moves in
 * two-percent steps with the arrow keys — a drag-only splitter is a splitter half the readers cannot use.
 */
const SplitView = forwardRef<HTMLDivElement, SplitViewProps>(function SplitView(
  { className, size, defaultValue = 32, onSizeChange, min = 18, max = 72, label, children, ...props },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { value: current, handleProps } = useResizableSeparator({
    value: size,
    defaultValue,
    onValueChange: onSizeChange,
    min,
    max,
    label,
    containerRef,
  });

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-rdk-part={markedName('rdk-split-view')}
      className={cx('rdk-split-view', className)}
      style={{ '--rdk-split-size': `${current}%` } as React.CSSProperties}
      {...props}
    >
      <div {...part('rdk-split-view__pane')}>{children[0]}</div>
      <div
        {...part('rdk-split-view__handle')}
        data-rdk-focus='control'
        {...handleProps}
      />
      <div {...part('rdk-split-view__pane')}>{children[1]}</div>
    </div>
  );
});

export { SplitView };
