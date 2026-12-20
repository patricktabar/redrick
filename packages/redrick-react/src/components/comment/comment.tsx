import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './comment.css';

export interface CommentAuthor {
  name: string;
  /** A face, not initials, when there is one. Initials are the fallback, not the design. */
  avatarSrc?: string;
  /** Whose side the author is on: it changes the name's weight, not the avatar's colour. */
  role?: string;
}

export interface CommentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What a tombstone says. English by default, like every other chrome word. */
  labels?: { deleted?: string };
  author: CommentAuthor;
  /** When it was said. A string: the app owns relative time (`formatRelativeTime`). */
  time?: ReactNode;
  /** The body. Prose, lists, code — whatever the thread is about. */
  children: ReactNode;
  /** Reply, edit, delete — as buttons or a menu. */
  actions?: ReactNode;
  /** A comment that was removed keeps its place: deleting a node from a conversation erases the answers. */
  isDeleted?: boolean;
  /** Nested replies, indented once and once only. */
  replies?: ReactNode;
  /** Marks the author as the current user, for a "you" or a highlight. */
  isOwn?: boolean;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/**
 * One voice in a thread. The avatar aligns with the first line of the body, the body keeps the reading
 * measure, and deletion is a state — not the absence of a node.
 */
const Comment = forwardRef<HTMLDivElement, CommentProps>(function Comment(
  { className, author, time, children, actions, isDeleted = false, replies, isOwn = false, labels, ...props },
  ref,
) {
  return (
    <article
      ref={ref as React.Ref<HTMLElement>}
      data-rdk-part={markedName('rdk-comment')}
      className={cx('rdk-comment', className)}
      data-deleted={isDeleted || undefined}
      data-own={isOwn || undefined}
      {...(props as HTMLAttributes<HTMLElement>)}
    >
      <div {...part('rdk-comment__avatar')}>
        {author.avatarSrc ? (
          <img
            src={author.avatarSrc}
            alt=''
            loading='lazy'
          />
        ) : (
          <span aria-hidden='true'>{initials(author.name)}</span>
        )}
      </div>
      <div {...part('rdk-comment__body')}>
        <header {...part('rdk-comment__head')}>
          <span {...part('rdk-comment__author')}>{author.name}</span>
          {author.role ? <span {...part('rdk-comment__role')}>{author.role}</span> : null}
          {time ? <time {...part('rdk-comment__time')}>{time}</time> : null}
        </header>
        {isDeleted ? (
          <p {...part('rdk-comment__deleted')}>{labels?.deleted ?? 'This comment was deleted.'}</p>
        ) : (
          <div {...part('rdk-comment__content')}>{children}</div>
        )}
        {actions && !isDeleted ? <div {...part('rdk-comment__actions')}>{actions}</div> : null}
        {replies ? <div {...part('rdk-comment__replies')}>{replies}</div> : null}
      </div>
    </article>
  );
});

export { Comment };
