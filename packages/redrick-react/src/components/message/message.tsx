import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './message.css';

export interface MessageProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** `end` is the reader's own turn; everything on that side is mirrored, including the avatar. */
  side?: 'start' | 'end';
  /** Who spoke. Omit it in a two-party thread where the side already says it. */
  name?: ReactNode;
  /** A time, a model, a state — read after the name, on the same baseline. */
  meta?: ReactNode;
  /** The picture, usually `<Avatar.Root>`. Positioned by the side, never by the caller. */
  avatar?: ReactNode;
  /** What can be done with this turn: copy, retry, branch. Placed under the content, on its side. */
  actions?: ReactNode;
}

/**
 * One turn: the sender's picture, their name, the content, and what can be done with it.
 *
 * The layout is the component. `Bubble` colours and shapes the words; `Message` decides where everything
 * sits, so a thread of forty turns does not re-derive alignment forty times.
 */
export function Message({ children, side = 'start', name, meta, avatar, actions, className, ...props }: MessageProps) {
  return (
    <div className={cx('rdk-message', className)} data-side={side} {...props}>
      {avatar ? <div className='rdk-message__avatar'>{avatar}</div> : null}
      <div className='rdk-message__column'>
        {name || meta ? (
          <div className='rdk-message__header'>
            {name ? <span className='rdk-message__name'>{name}</span> : null}
            {meta ? <span className='rdk-message__meta'>{meta}</span> : null}
          </div>
        ) : null}
        <div className='rdk-message__content'>{children}</div>
        {actions ? <div className='rdk-message__actions'>{actions}</div> : null}
      </div>
    </div>
  );
}
