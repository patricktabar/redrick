import {
  Text as RACText,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastQueue as RACToastQueue,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './toast.css';
import { IconAlert, IconCheck, IconInfo } from '../../lib/icons.tsx';
import { CloseButton } from '../close-button/close-button.tsx';

/** One action per toast: a notification is a sentence with a verb, not a toolbar. */
export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastContent {
  title: ReactNode;
  description?: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  action?: ToastAction;
}

/** The default life of a toast. Every toast can override it; the component does not guess. */
export const TOAST_TIMEOUT = 5000;

/**
 * Adds a toast with the system default timeout, so "5 seconds" lives in one place instead of in every
 * call site. Pass `timeout: null` for a toast that waits for the user.
 */
export function showToast(
  queue: RACToastQueue<ToastContent>,
  content: ToastContent,
  options: { timeout?: number | null } = {},
) {
  // `null` means "wait for the user": React Aria wants `undefined` for that, not `null`.
  const timeout = options.timeout === undefined ? TOAST_TIMEOUT : (options.timeout ?? undefined);
  return queue.add(content, { timeout });
}

/** RAC's queue, re-exported so consumers never import a second toast stack. */
export const ToastQueue = RACToastQueue;
export type ToastQueue = RACToastQueue<ToastContent>;

export interface ToastProps {
  queue: RACToastQueue<ToastContent>;
  'aria-label'?: string;
  className?: string;
  /** How many toasts stay visible before the rest fold behind a counter. */
  maxVisible?: number;
  /**
   * `solid` for app chrome, `glass` when the toast floats over content the user should still sense —
   * the tone tint stays, the surface becomes translucent and blurs what is behind it.
   */
  variant?: 'solid' | 'glass';
  /**
   * Show how long the toast has left. The shape follows `progressPlacement`: a ring next to the
   * dismiss, a ring around it, or a hairline along the top or bottom edge.
   */
  showProgress?: boolean;
  progressPlacement?: 'close' | 'around' | 'top' | 'bottom';
  /**
   * Hide the dismiss control. Present by default: a toast with an action still offers both exits —
   * hiding it is a decision, so it reads as a hide flag rather than a boolean to switch on.
   */
  hideCloseButton?: boolean;
}

/** The remaining life of a toast, drawn in the toast's own ink. */
function ToastProgress({ placement, timeout }: { placement: NonNullable<ToastProps['progressPlacement']>; timeout: number }) {
  if (placement === 'top' || placement === 'bottom') {
    return (
      <span
        className='rdk-toast__progress-line'
        data-placement={placement}
        style={{ '--rdk-toast-timer': `${timeout}ms` } as CSSProperties}
        aria-hidden='true'
      />
    );
  }
  return (
    <span
      className='rdk-toast__progress-ring'
      data-placement={placement}
      style={{ '--rdk-toast-timer': `${timeout}ms` } as CSSProperties}
      aria-hidden='true'
    >
      <svg
        viewBox='0 0 20 20'
        width='20'
        height='20'
      >
        <circle
          cx='10'
          cy='10'
          r='8'
          fill='none'
          strokeWidth='2'
          pathLength={100}
          className='rdk-toast__progress-track'
        />
        <circle
          cx='10'
          cy='10'
          r='8'
          fill='none'
          strokeWidth='2'
          pathLength={100}
          className='rdk-toast__progress-fill'
        />
      </svg>
    </span>
  );
}

/**
 * Fixed-position region that renders whatever is in the queue. Mount it once, near the app root:
 * two regions means two live regions and every toast is announced twice. Development builds say so
 * out loud instead of leaving you to guess why everything is announced twice.
 */
const mountedQueues = new Set<unknown>();
export function Toast({
  queue,
  className,
  maxVisible = 3,
  variant = 'solid',
  hideCloseButton = false,
  showProgress = false,
  progressPlacement = 'close',
  'aria-label': ariaLabel = 'Notifications',
}: ToastProps) {
  // Hovering or focusing the stack unfolds it: the counter is never the only way back to a toast.
  const [expanded, setExpanded] = useState(false);
  // The CSS countdown has to stop with the timers: same event, two clocks.
  const [paused, setPaused] = useState(false);
  // The queue is an event emitter, not React state: subscribe so the counter follows it.
  const [visible, setVisible] = useState(() => [...queue.visibleToasts]);
  useEffect(() => queue.subscribe(() => setVisible([...queue.visibleToasts])), [queue]);
  useEffect(() => {
    // A browser bundle has no `process`: read it off globalThis and treat absence as development.
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.NODE_ENV === 'production') return;
    if (mountedQueues.has(queue)) {
      console.warn(
        'Redrick: this ToastQueue is mounted in more than one <Toast>. One region per queue, or every toast is announced twice.',
      );
    }
    mountedQueues.add(queue);
    return () => {
      mountedQueues.delete(queue);
    };
  }, [queue]);
  const folded = visible.length > maxVisible;
  const hiddenCount = folded ? visible.length - maxVisible : 0;
  const isOpen = expanded || !folded;

  return (
    <div
      className={cx('rdk-toast__stack', className)}
      data-expanded={isOpen ? 'true' : undefined}
      data-paused={paused ? 'true' : undefined}
      onPointerEnter={() => {
        setExpanded(true);
        setPaused(true);
        // Reading a toast is not a reason for it to disappear: the timers stop while the pointer or
        // the focus is inside the stack, and resume where they were.
        queue.pauseAll();
      }}
      onPointerLeave={() => {
        setExpanded(false);
        setPaused(false);
        queue.resumeAll();
      }}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setExpanded(true);
        setPaused(true);
        queue.pauseAll();
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setExpanded(false);
        setPaused(false);
        queue.resumeAll();
      }}
    >
      <RACToastRegion
        queue={queue}
        aria-label={ariaLabel}
        className='rdk-toast__region'
      >
        {({ toast }) => {
          const index = visible.findIndex((queued) => queued.key === toast.key);
          const hidden = folded && !expanded && index < hiddenCount;
          return (
            <RACToast
              toast={toast}
              className='rdk-toast'
              data-tone={toast.content.tone ?? 'neutral'}
              data-variant={variant}
              data-rdk-sheen={variant === 'solid' ? 'true' : undefined}
              data-hidden={hidden ? 'true' : undefined}
            >
              <span
                className='rdk-toast__icon'
                aria-hidden='true'
              >
                {toast.content.tone === 'success' ? <IconCheck /> : toast.content.tone === 'danger' || toast.content.tone === 'warning' ? <IconAlert /> : <IconInfo />}
              </span>
              <RACToastContent className='rdk-toast__content'>
                <RACText
                  slot='title'
                  className='rdk-toast__title'
                >
                  {toast.content.title}
                </RACText>
                {toast.content.description ? (
                  <RACText
                    slot='description'
                    className='rdk-toast__description'
                  >
                    {toast.content.description}
                  </RACText>
                ) : null}
              </RACToastContent>
              {toast.content.action ? (
                <button
                  type='button'
                  className='rdk-toast__action'
                  onClick={() => {
                    toast.content.action?.onAction();
                    queue.close(toast.key);
                  }}
                >
                  {toast.content.action.label}
                </button>
              ) : null}
              {showProgress && toast.timeout ? (
                <ToastProgress
                  placement={progressPlacement}
                  timeout={toast.timeout}
                />
              ) : null}
              {hideCloseButton ? null : (
                <CloseButton
                  slot='close'
                  size='md'
                  label='Dismiss'
                  className='rdk-toast__close'
                />
              )}
            </RACToast>
          );
        }}
      </RACToastRegion>

      {hiddenCount > 0 && !expanded ? (
        <button
          type='button'
          className='rdk-toast__fold'
          onClick={() => setExpanded(true)}
        >
          +{hiddenCount} more
        </button>
      ) : null}
    </div>
  );
}
