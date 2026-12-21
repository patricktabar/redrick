import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
  const [internal, setInternal] = useState(defaultValue);
  const current = size ?? internal;
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Stable identity: the pointer listener below is installed once, and a stale `commit` would clamp
  // against the values from the first render.
  const commit = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, min), max);
      if (size === undefined) setInternal(clamped);
      onSizeChange?.(clamped);
    },
    [min, max, size, onSizeChange],
  );

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      commit(((event.clientX - rect.left) / rect.width) * 100);
    };
    const stop = () => {
      dragging.current = false;
      document.body.style.removeProperty('cursor');
      document.body.style.removeProperty('user-select');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
  }, [commit]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    // A drag that selects text across both panes is the classic splitter bug.
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      commit(current - step);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      commit(current + step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commit(min);
    } else if (event.key === 'End') {
      event.preventDefault();
      commit(max);
    }
  };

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
        role='separator'
        tabIndex={0}
        aria-label={label}
        aria-orientation='vertical'
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(current)}
        aria-valuetext={`${Math.round(current)}%`}
        onPointerDown={startDrag}
        onKeyDown={onKeyDown}
        onDoubleClick={() => commit(defaultValue)}
      />
      <div {...part('rdk-split-view__pane')}>{children[1]}</div>
    </div>
  );
});

export { SplitView };
