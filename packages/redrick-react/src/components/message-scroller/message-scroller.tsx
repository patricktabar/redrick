import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './message-scroller.css';

interface ScrollerContext {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  /** True while the reader is at the bottom, which is the only state in which following a reply is wanted. */
  stickRef: React.MutableRefObject<boolean>;
  peek: number;
}

const Context = createContext<ScrollerContext | null>(null);

function useScroller(component: string): ScrollerContext {
  const value = useContext(Context);
  if (!value) throw new Error(`${component} must be used inside <MessageScroller>`);
  return value;
}

export interface MessageScrollerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Names the region for a screen reader. "Messages" is right for almost every thread. */
  label?: string;
  /** How much of the previous turn stays visible above an anchored one, in pixels. */
  peek?: number;
  /** What the jump button says. English by default, like every other chrome word. */
  labels?: { jump?: string };
  /** Hide the jump-to-end button entirely, for a short thread that never overflows. */
  hideJumpButton?: boolean;
}

const BOTTOM_THRESHOLD = 24;

/**
 * The transcript: a scrollable region that follows a reply while it streams, stops the moment the reader
 * scrolls up, and offers a way back to the end.
 *
 * The three behaviours are one decision each: `stick` is measured before every update (were we at the
 * bottom?), an anchored turn scrolls itself to the top once, and the jump button exists only while there is
 * something below. None of them touch the messages themselves.
 */
const Root = forwardRef<HTMLDivElement, MessageScrollerProps>(function MessageScroller(
  { children, label = 'Messages', peek = 64, hideJumpButton, labels, className, ...props },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stickRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);

  const readStick = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    stickRef.current = distance <= BOTTOM_THRESHOLD;
    setAtBottom(stickRef.current);
  }, []);

  // Before paint, so a turn that grows never leaves the reader one frame behind the stream.
  useLayoutEffect(() => {
    readStick();
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onScroll = () => readStick();
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => viewport.removeEventListener('scroll', onScroll);
  }, [readStick]);

  // Content that grows (a streamed reply) is followed only if the reader was already at the end.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      if (!stickRef.current) return;
      viewport.scrollTop = viewport.scrollHeight;
    });
    const content = viewport.firstElementChild;
    if (content) observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const jumpToEnd = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
  };

  return (
    <Context.Provider value={{ viewportRef, stickRef, peek }}>
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-scroller')}
        className={cx('rdk-scroller', className)}
        {...props}
      >
        <div
          ref={viewportRef}
          {...part('rdk-scroller__viewport')}
          data-rdk-focus='control'
          role='region'
          aria-label={label}
          tabIndex={0}
        >
          <div
            {...part('rdk-scroller__content')}
            role='log'
            aria-live='polite'
            aria-relevant='additions'
          >
            {children}
          </div>
        </div>
        {!hideJumpButton && !atBottom ? (
          <button
            type='button'
            {...part('rdk-scroller__jump')}
            data-rdk-focus='control'
            onClick={jumpToEnd}
          >
            {labels?.jump ?? 'Jump to latest'}
          </button>
        ) : null}
      </div>
    </Context.Provider>
  );
});

export interface MessageScrollerItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /**
   * Marks the turn a new message anchors under: when it appears, the transcript brings it to the top with
   * `peek` pixels of the previous turn still showing, so the reply starts at its first line.
   */
  anchor?: boolean;
}

const Item = forwardRef<HTMLDivElement, MessageScrollerItemProps>(function MessageScrollerItem(
  { children, anchor, className, ...props },
  ref,
) {
  const { viewportRef, peek } = useScroller('MessageScroller.Item');
  const localRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!anchor) return;
    const viewport = viewportRef.current;
    const item = localRef.current;
    if (!viewport || !item) return;
    // Measured from the item's own offset inside the content, not from a rect: no scroll happened yet.
    viewport.scrollTop = Math.max(0, item.offsetTop - peek);
  }, [anchor, peek, viewportRef]);

  return (
    <div
      ref={(node) => {
        localRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-rdk-part={markedName('rdk-scroller__item')}
      className={cx('rdk-scroller__item', className)}
      {...props}
    >
      {children}
    </div>
  );
});

/**
 * The one export: a scroller and, on it, the item that can anchor. Kept as a namespace so a consumer writes
 * `MessageScroller.Viewport`-shaped code without importing three names from three modules.
 */
export const MessageScroller = Object.assign(Root, { Item });
