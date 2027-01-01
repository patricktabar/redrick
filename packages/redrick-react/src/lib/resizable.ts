import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';

/**
 * The shared splitter behaviour: a `separator` that is a real focus stop, announces its value in percent,
 * drags with a pointer and moves in two-percent steps with the arrow keys. SplitView and SidePeek both use
 * this hook so the two resize affordances cannot drift apart.
 */
export interface ResizableSeparatorOptions {
  /** Controlled percentage. Uncontrolled with `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** Accessible name for the separator. Required: a separator with no name is a mystery tab stop. */
  label: string;
  /** Which arrow key grows the value. Defaults to `right` (a left pane); a right-docked pane uses `left`. */
  growOn?: 'left' | 'right';
  /** Measure a pointer position as a percentage. Defaults to a left pane inside `containerRef`. */
  measure?: (clientX: number, container: HTMLElement | null) => number;
  /** The measured track. Optional when `measure` reads the viewport itself. */
  containerRef?: RefObject<HTMLElement | null>;
}

export interface ResizableSeparatorHandleProps {
  role: 'separator';
  tabIndex: number;
  'aria-label': string;
  'aria-orientation': 'vertical';
  'aria-valuemin': number;
  'aria-valuemax': number;
  'aria-valuenow': number;
  'aria-valuetext': string;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onDoubleClick: () => void;
}

export function useResizableSeparator(options: ResizableSeparatorOptions): {
  value: number;
  handleProps: ResizableSeparatorHandleProps;
} {
  const {
    value: valueProp,
    defaultValue = 32,
    onValueChange,
    min = 18,
    max = 72,
    label,
    growOn = 'right',
    measure,
    containerRef,
  } = options;

  const [internal, setInternal] = useState(defaultValue);
  const current = valueProp ?? internal;
  const dragging = useRef(false);

  const commit = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, min), max);
      if (valueProp === undefined) setInternal(clamped);
      onValueChange?.(clamped);
    },
    [min, max, valueProp, onValueChange],
  );

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      if (!dragging.current) return;
      const container = containerRef?.current ?? null;
      let next: number;
      if (measure) {
        next = measure(event.clientX, container);
      } else {
        const rect = container?.getBoundingClientRect() ?? {
          left: 0,
          width: typeof window === 'undefined' ? 1 : window.innerWidth || 1,
        };
        if (!rect.width) return;
        next = ((event.clientX - rect.left) / rect.width) * 100;
      }
      commit(next);
    };
    const stop = () => {
      if (!dragging.current) return;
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
  }, [commit, measure, containerRef]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    // A drag that selects text across the page is the classic splitter bug.
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    const grow = growOn === 'left' ? 'ArrowLeft' : 'ArrowRight';
    const shrink = growOn === 'left' ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === grow) {
      event.preventDefault();
      commit(current + step);
    } else if (event.key === shrink) {
      event.preventDefault();
      commit(current - step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commit(min);
    } else if (event.key === 'End') {
      event.preventDefault();
      commit(max);
    }
  };

  return {
    value: current,
    handleProps: {
      role: 'separator',
      tabIndex: 0,
      'aria-label': label,
      'aria-orientation': 'vertical',
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': Math.round(current),
      'aria-valuetext': `${Math.round(current)}%`,
      onPointerDown: startDrag,
      onKeyDown,
      onDoubleClick: () => commit(defaultValue),
    },
  };
}
