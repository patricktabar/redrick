import {
  Button as RACButton,
  Text as RACText,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastQueue as RACToastQueue,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './toast.css';

export interface ToastContent {
  title: ReactNode;
  description?: ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}

/** RAC's queue, re-exported so consumers never import a second toast stack. */
export const ToastQueue = RACToastQueue;
export type ToastQueue = RACToastQueue<ToastContent>;

export interface ToastProps {
  queue: RACToastQueue<ToastContent>;
  'aria-label'?: string;
  className?: string;
}

/**
 * Fixed-position region that renders whatever is in the queue. Mount it once, near the app root:
 * two regions means two live regions and every toast is announced twice.
 */
export function Toast({ queue, className, 'aria-label': ariaLabel = 'Notifications' }: ToastProps) {
  return (
    <RACToastRegion
      queue={queue}
      aria-label={ariaLabel}
      className={cx('rdk-toast__region', className)}
    >
      {({ toast }) => (
        <RACToast
          toast={toast}
          className='rdk-toast'
          data-tone={toast.content.tone ?? 'neutral'}
        >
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
          <RACButton
            slot='close'
            className='rdk-toast__close'
            aria-label='Dismiss'
          >
            <svg
              viewBox='0 0 16 16'
              width='12'
              height='12'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.5'
            >
              <path
                d='M4 4l8 8M12 4l-8 8'
                strokeLinecap='round'
              />
            </svg>
          </RACButton>
        </RACToast>
      )}
    </RACToastRegion>
  );
}
