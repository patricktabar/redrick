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
import { IconAlert, IconCheck, IconInfo } from '../../lib/icons.tsx';
import { CloseButton } from '../close-button/close-button.tsx';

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
          <span
            className='rdk-toast__icon'
            aria-hidden='true'
          >
            {toast.content.tone === 'success' ? (
              <IconCheck />
            ) : toast.content.tone === 'warning' ? (
              <IconAlert />
            ) : toast.content.tone === 'danger' ? (
              <IconAlert />
            ) : (
              <IconInfo />
            )}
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
      )}
    </RACToastRegion>
  );
}
