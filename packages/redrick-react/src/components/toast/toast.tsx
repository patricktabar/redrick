import {
  Text as RACText,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastQueue as RACToastQueue,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import { useEffect, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './toast.css';
import { IconAlert, IconCheck, IconInfo } from '../../lib/icons.tsx';
import { CloseButton } from '../close-button/close-button.tsx';

export interface ToastContent {
  title: ReactNode;
  description?: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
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
}

/**
 * Fixed-position region that renders whatever is in the queue. Mount it once, near the app root:
 * two regions means two live regions and every toast is announced twice.
 */
export function Toast({
  queue,
  className,
  maxVisible = 3,
  variant = 'solid',
  'aria-label': ariaLabel = 'Notifications',
}: ToastProps) {
  // Hovering or focusing the stack unfolds it: the counter is never the only way back to a toast.
  const [expanded, setExpanded] = useState(false);
  // The queue is an event emitter, not React state: subscribe so the counter follows it.
  const [visible, setVisible] = useState(() => [...queue.visibleToasts]);
  useEffect(() => queue.subscribe(() => setVisible([...queue.visibleToasts])), [queue]);
  const folded = visible.length > maxVisible;
  const hiddenCount = folded ? visible.length - maxVisible : 0;
  const isOpen = expanded || !folded;

  return (
    <div
      className={cx('rdk-toast__stack', className)}
      data-expanded={isOpen ? 'true' : undefined}
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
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
              <CloseButton
                slot='close'
                size='sm'
                label='Dismiss'
                className='rdk-toast__close'
              />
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
