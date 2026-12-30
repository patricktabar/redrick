import {
  Text as RACText,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastQueue as RACToastQueue,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { UNSAFE_PortalProvider } from 'react-aria';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './toast.css';
import { IconAlert, IconCheck, IconInfo } from '../../lib/icons.tsx';
import { Spinner } from '../spinner/spinner.tsx';
import { CloseButton } from '../close-button/close-button.tsx';

/** One action per toast: a notification is a sentence with a verb, not a toolbar. */
export interface ToastAction {
  label: string;
  onAction: () => void;
}

export const TOAST_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;

export interface ToastContent {
  title: ReactNode;
  description?: ReactNode;
  tone?: (typeof TOAST_TONES)[number];
  action?: ToastAction;
  /** Work is in flight: the icon slot holds a spinner and the toast announces itself as busy. */
  pending?: boolean;
  /**
   * How the toast is announced: `alert` interrupts (danger and warning default to it), `status` waits its turn
   * (success, info, neutral and accent default to it).
   */
  role?: 'alert' | 'status';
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

export interface PromiseToastMessages<T> {
  loading: ToastContent | string;
  success: (value: T) => ToastContent | string;
  error: (error: unknown) => ToastContent | string;
}

/**
 * One call for work that takes a while: a toast that says it is working, then the result.
 *
 * React Aria's queue has `add` and `close` but no `update`, so the loading toast is *replaced* rather
 * than mutated. The exit and enter animations are what make it read as one toast changing its mind;
 * anything calmer would need a mutable store the queue does not have.
 */
export function showPromiseToast<T>(
  queue: ToastQueue,
  promise: Promise<T>,
  messages: PromiseToastMessages<T>,
  options: { timeout?: number | null } = {},
) {
  const toContent = (value: ToastContent | string): ToastContent =>
    typeof value === 'string' ? { title: value } : value;

  const key = showToast(queue, { ...toContent(messages.loading), pending: true, tone: 'neutral' }, { timeout: null });

  return promise.then(
    (value) => {
      queue.close(key);
      showToast(queue, toContent(messages.success(value)), options);
      return value;
    },
    (error: unknown) => {
      queue.close(key);
      const content = toContent(messages.error(error));
      showToast(queue, { tone: 'danger', ...content }, options);
      throw error;
    },
  );
}

/** RAC's queue, re-exported so consumers never import a second toast stack. */
export const ToastQueue = RACToastQueue;
export type ToastQueue = RACToastQueue<ToastContent>;

export const TOAST_VARIANTS = ['solid', 'glass'] as const;
export const TOAST_PROGRESS_PLACEMENTS = ['top', 'bottom'] as const;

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
  variant?: (typeof TOAST_VARIANTS)[number];
  /**
   * Show how long the toast has left. The shape follows `progressPlacement`: a ring next to the
   * dismiss, a ring around it, or a hairline along the top or bottom edge.
   */
  showProgress?: boolean;
  progressPlacement?: (typeof TOAST_PROGRESS_PLACEMENTS)[number];
  /**
   * Hide the dismiss control. Present by default: a toast with an action still offers both exits —
   * hiding it is a decision, so it reads as a hide flag rather than a boolean to switch on.
   */
  hideCloseButton?: boolean;
  /** Accessible label of the dismiss control (default `Dismiss`). */
  dismissLabel?: string;
  /** Label of the fold control; a string replaces the default `+N more`, a function receives the hidden count. */
  moreLabel?: string | ((count: number) => string);
  /** Bottom offset of the fixed stack, any CSS length (default `--rdk-space-400`). */
  offset?: string;
}

/** The remaining life of a toast: a hairline that shrinks, clipped to the toast's own radius. */
function ToastProgress({
  placement,
  timeout,
}: {
  placement: NonNullable<ToastProps['progressPlacement']>;
  timeout: number;
}) {
  return (
    <span
      {...part('rdk-toast__progress-clip')}
      aria-hidden='true'
    >
      <span
        {...part('rdk-toast__progress-line')}
        data-placement={placement}
        style={{ '--rdk-toast-timer': `${timeout}ms` } as CSSProperties}
      />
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
  progressPlacement = 'bottom',
  dismissLabel = 'Dismiss',
  moreLabel = (count: number) => `+${count} more`,
  offset,
  'aria-label': ariaLabel = 'Notifications',
}: ToastProps) {
  // Hovering or focusing the stack unfolds it: the counter is never the only way back to a toast.
  const [expanded, setExpanded] = useState(false);
  // The CSS countdown has to stop with the timers: same event, two clocks.
  const [paused, setPaused] = useState(false);
  // The queue is an event emitter, not React state: subscribe so the counter follows it.
  const [visible, setVisible] = useState(() => [...queue.visibleToasts]);
  /*
   * RAC portals the region to <body>, which leaves this stack an empty box and hands the fixed geometry to
   * nobody. Point the portal back at the stack: the CSS, the fold counter and pause-on-hover all assume the
   * region lives here.
   */
  const stackRef = useRef<HTMLDivElement>(null);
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
      ref={stackRef}
      data-rdk-part={markedName('rdk-toast__stack')}
      className={cx('rdk-toast__stack', className)}
      data-expanded={isOpen ? 'true' : undefined}
      data-paused={paused ? 'true' : undefined}
      style={offset ? ({ '--rdk-toast-offset': offset } as CSSProperties) : undefined}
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
      <UNSAFE_PortalProvider getContainer={() => stackRef.current}>
        <RACToastRegion
          queue={queue}
          aria-label={ariaLabel}
          {...part('rdk-toast__region')}
        >
          {({ toast }) => {
            const index = visible.findIndex((queued) => queued.key === toast.key);
            const hidden = folded && !expanded && index < hiddenCount;
            const announced =
              toast.content.role ??
              (toast.content.tone === 'danger' || toast.content.tone === 'warning' ? 'alert' : 'status');
            return (
              <RACToast
                toast={toast}
                ref={(node) => {
                  if (node) node.setAttribute('role', announced === 'alert' ? 'alertdialog' : 'status');
                }}
                {...part('rdk-toast')}
                data-tone={toast.content.tone ?? 'neutral'}
                data-variant={variant}
                data-rdk-sheen={variant === 'solid' ? 'true' : undefined}
                data-hidden={hidden ? 'true' : undefined}
              >
                <span
                  {...part('rdk-toast__icon')}
                  aria-hidden='true'
                >
                  {toast.content.pending ? (
                    <Spinner
                      size='sm'
                      label=''
                    />
                  ) : toast.content.tone === 'success' ? (
                    <IconCheck />
                  ) : toast.content.tone === 'danger' || toast.content.tone === 'warning' ? (
                    <IconAlert />
                  ) : (
                    <IconInfo />
                  )}
                </span>
                <RACToastContent
                  {...part('rdk-toast__content')}
                  {...({ role: announced } as Record<string, unknown>)}
                >
                  <RACText
                    slot='title'
                    {...part('rdk-toast__title')}
                  >
                    {toast.content.title}
                  </RACText>
                  {toast.content.description ? (
                    <RACText
                      slot='description'
                      {...part('rdk-toast__description')}
                    >
                      {toast.content.description}
                    </RACText>
                  ) : null}
                </RACToastContent>
                {toast.content.action ? (
                  <button
                    type='button'
                    {...part('rdk-toast__action')}
                    data-rdk-focus='control'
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
                    label={dismissLabel}
                    {...part('rdk-toast__close')}
                    data-rdk-focus='control'
                  />
                )}
              </RACToast>
            );
          }}
        </RACToastRegion>
      </UNSAFE_PortalProvider>

      {hiddenCount > 0 && !expanded ? (
        <button
          type='button'
          {...part('rdk-toast__fold')}
          data-rdk-focus='control'
          onClick={() => setExpanded(true)}
        >
          {typeof moreLabel === 'function' ? moreLabel(hiddenCount) : moreLabel}
        </button>
      ) : null}
    </div>
  );
}
