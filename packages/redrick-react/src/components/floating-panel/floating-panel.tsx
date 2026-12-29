import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconX } from '../../lib/icons.tsx';
import './floating-panel.css';

export interface FloatingPanelProps {
  /** The panel's name. Required: a window with no title is a mystery box. */
  title: ReactNode;
  children: ReactNode;
  /** Where it opens, in viewport pixels from the bottom-right corner. */
  defaultPosition?: { x: number; y: number };
  /** A close button. On by default; pass `onClose` to decide what closing means. */
  onClose?: () => void;
  closable?: boolean;
  /** What the drag handle and the close button announce. English by default. */
  labels?: { move?: string; close?: string };
  /** The dialog's accessible name when `title` is not a plain string (a title with a badge in it, say). */
  label?: string;
  /** `solid` by default; `glass` frosts a panel meant to hover over the page. */
  surface?: 'solid' | 'glass';
  /** Pixels moved per arrow key. */
  keyboardStep?: number;
  /**
   * How far the panel may hang past the left and right edges of the window, in pixels (100 by default). The header
   * can never leave the window top or bottom — it is the only handle to drag the panel back.
   */
  edgeThreshold?: number;
  className?: string;
}

/**
 * A panel that floats over the page and can be moved out of the way.
 *
 * Dragging is a pointer affordance, not the only one: the header takes focus and the arrow keys move the
 * panel, so a keyboard user is not stuck with a window on top of what they were reading. The panel is
 * `role="dialog"` without `aria-modal` — it does not block the rest of the page, and it should not pretend to.
 */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
  {
    title,
    children,
    defaultPosition = { x: 24, y: 24 },
    onClose,
    closable = true,
    labels,
    label,
    surface = 'solid',
    keyboardStep = 16,
    edgeThreshold = 100,
    className,
  },
  ref,
) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(defaultPosition);
  const dragging = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);

  /*
   * The position is an inset from the bottom-right corner: a smaller x/y moves the panel right/down, a larger one
   * moves it left/up. The header is the only handle, so it has to stay reachable: vertically it never leaves the
   * window (the body may hang below the bottom edge when the window is shorter than the panel); horizontally the
   * panel may hang past an edge by `edgeThreshold` pixels.
   */
  const clamp = useCallback(
    (next: { x: number; y: number }) => {
      const panel = panelRef.current;
      if (!panel) return next;
      const rect = panel.getBoundingClientRect();
      const header = panel.firstElementChild as HTMLElement | null;
      const headerHeight = header?.getBoundingClientRect().height ?? rect.height;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const minX = -edgeThreshold;
      const maxX = Math.max(viewportWidth - rect.width + edgeThreshold, minX);
      const minY = headerHeight - rect.height;
      const maxY = Math.max(viewportHeight - rect.height, minY);
      return {
        x: Math.min(Math.max(next.x, minX), maxX),
        y: Math.min(Math.max(next.y, minY), maxY),
      };
    },
    [edgeThreshold],
  );

  // Keep the header reachable when the window or the panel itself changes size.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const reclamp = () => setPosition((current) => clamp(current));
    window.addEventListener('resize', reclamp);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(reclamp) : null;
    observer?.observe(panel);
    return () => {
      window.removeEventListener('resize', reclamp);
      observer?.disconnect();
    };
  }, [clamp]);

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      const start = dragging.current;
      if (!start) return;
      // The position is an inset from the bottom-right corner, so a drag to the left *increases* it.
      setPosition(
        clamp({
          x: start.startX - (event.clientX - start.pointerX),
          y: start.startY - (event.clientY - start.pointerY),
        }),
      );
    };
    const stop = () => {
      dragging.current = null;
      document.body.style.removeProperty('user-select');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
  }, [clamp]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: position.x,
      startY: position.y,
    };
    // A drag that selects the page text behind the panel is the classic defect of a floating window.
    document.body.style.userSelect = 'none';
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Same inversion: the panel is anchored to the bottom-right, so moving it left grows the right inset.
    const deltas: Record<string, [number, number]> = {
      ArrowUp: [0, keyboardStep],
      ArrowDown: [0, -keyboardStep],
      ArrowLeft: [keyboardStep, 0],
      ArrowRight: [-keyboardStep, 0],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    setPosition((current) => clamp({ x: current.x + delta[0], y: current.y + delta[1] }));
  };

  return (
    <div
      ref={(node) => {
        panelRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-rdk-part={markedName('rdk-floating-panel')}
      className={cx('rdk-floating-panel', className, surface === 'glass' && 'rdk-surface-glass')}
      role='dialog'
      aria-label={typeof title === 'string' ? title : label}
      data-surface={surface}
      style={{ insetInlineEnd: position.x, insetBlockEnd: position.y }}
    >
      <div
        {...part('rdk-floating-panel__header')}
        data-rdk-focus='control'
        tabIndex={0}
        onPointerDown={startDrag}
        onKeyDown={onKeyDown}
        aria-label={labels?.move ?? 'Move panel'}
        role='group'
      >
        <span {...part('rdk-floating-panel__title')}>{title}</span>
        {closable ? (
          <button
            type='button'
            {...part('rdk-floating-panel__close')}
            data-rdk-focus='control'
            aria-label={labels?.close ?? 'Close'}
            onClick={onClose}
          >
            <IconX />
          </button>
        ) : null}
      </div>
      <div {...part('rdk-floating-panel__body')}>{children}</div>
    </div>
  );
});
