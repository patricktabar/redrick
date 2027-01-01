import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconAlert, IconCheck, IconFile, IconRefresh, IconX } from '../../lib/icons.tsx';
import { Spinner } from '../spinner/spinner.tsx';
import './attachment.css';

export type AttachmentState = 'idle' | 'uploading' | 'processing' | 'error' | 'done';

export interface AttachmentProps extends HTMLAttributes<HTMLDivElement> {
  /** The file's name. It is also the name of the remove button, so a row of five chips is not five "Remove"s. */
  name: string;
  /** A line under the name: `PDF · 2.4 MB`, or the state in words: `Uploading · 64%`. */
  meta?: ReactNode;
  /** The upload's state. It changes the look, and it is written into `meta` — a shimmer is not a word. */
  state?: AttachmentState;
  size?: 'sm' | 'md';
  /** A picture instead of an icon, for screenshots and photos. */
  thumbnail?: string;
  icon?: ReactNode;
  onRemove?: () => void;
  /** While uploading, the action cancels instead of removing. */
  onCancel?: () => void;
  /**
   * Retry a failed upload. Rendered only in `error`, named `Retry <file>`, and it becomes the cancel
   * action while the retry is uploading so keyboard focus stays on the same button.
   */
  onRetry?: () => void;
}

const STATE_LABEL: Record<AttachmentState, string> = {
  idle: 'Ready to send',
  uploading: 'Uploading',
  processing: 'Processing',
  error: 'Upload failed',
  done: 'Ready',
};

/**
 * One file as a chip: what it is, how big, and where the upload got to.
 *
 * It draws the file and never uploads it — the request belongs to the app, which passes `state` as the
 * upload moves. That is also why the state has a word: `data-state` is colour, and colour is not an
 * announcement.
 */
export function Attachment({
  name,
  meta,
  state = 'done',
  size = 'md',
  thumbnail,
  icon,
  onRemove,
  onCancel,
  onRetry,
  className,
  ...props
}: AttachmentProps) {
  const busy = state === 'uploading' || state === 'processing';
  return (
    <div
      data-rdk-part={markedName('rdk-attachment')}
      className={cx('rdk-attachment', className)}
      data-state={state}
      data-size={size}
      {...props}
    >
      <div {...part('rdk-attachment__media')}>
        {thumbnail ? (
          <img
            {...part('rdk-attachment__thumb')}
            src={thumbnail}
            alt=''
          />
        ) : busy ? (
          /* Busy and failed are transient signals, so they outrank the file's own glyph: the icon says what
             the file is, the spinner says what is happening to it, and only one fits in 28px. */
          <Spinner
            size='sm'
            variant='arc'
          />
        ) : state === 'error' ? (
          <IconAlert size='sm' />
        ) : (
          (icon ?? (state === 'done' ? <IconCheck size='sm' /> : <IconFile size='sm' />))
        )}
        {/* A finished file keeps its own glyph, so success needs a mark of its own: colour alone is not a state. */}
        {state === 'done' && (thumbnail || icon) ? (
          <span
            {...part('rdk-attachment__tick')}
            aria-hidden='true'
          >
            <IconCheck size='sm' />
          </span>
        ) : null}
      </div>
      <div {...part('rdk-attachment__text')}>
        <span {...part('rdk-attachment__name')}>{name}</span>
        <span {...part('rdk-attachment__meta')}>{meta ?? STATE_LABEL[state]}</span>
      </div>
      {busy && onCancel ? (
        <button
          key='primary'
          type='button'
          {...part('rdk-attachment__action')}
          data-rdk-focus='control'
          aria-label={`Cancel uploading ${name}`}
          onClick={onCancel}
        >
          <IconX />
        </button>
      ) : state === 'error' && onRetry ? (
        /* The retry button takes the primary slot in `error`, so when the retry starts uploading the same
           DOM node turns into Cancel and keeps keyboard focus instead of dropping it to the document. */
        <button
          key='primary'
          type='button'
          {...part('rdk-attachment__retry')}
          data-rdk-focus='control'
          aria-label={`Retry ${name}`}
          onClick={onRetry}
        >
          <IconRefresh />
        </button>
      ) : null}
      {!busy && onRemove ? (
        <button
          type='button'
          {...part('rdk-attachment__action')}
          data-rdk-focus='control'
          aria-label={`Remove ${name}`}
          onClick={onRemove}
        >
          <IconX />
        </button>
      ) : null}
    </div>
  );
}
