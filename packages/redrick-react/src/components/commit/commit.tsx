import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { ClipboardButton } from '../clipboard/clipboard.tsx';
import { Badge, type BadgeTone } from '../badge/badge.tsx';
import './commit.css';

export type CommitFileStatus = 'added' | 'modified' | 'deleted' | 'renamed';

export interface CommitFile {
  path: string;
  status: CommitFileStatus;
  additions?: number;
  deletions?: number;
}

export interface CommitAuthor {
  name: string;
  /** A picture; without one the initials are drawn. */
  src?: string;
  initials?: string;
}

export interface CommitProps extends HTMLAttributes<HTMLElement> {
  message: string;
  /** The full hash: the short form is derived, the copy button takes the whole thing. */
  hash: string;
  author: CommitAuthor;
  date: Date;
  files?: CommitFile[];
  /** A locale for the relative time. Fixed by default so the server and the browser agree. */
  locale?: string;
}

const STATUS_LABEL: Record<CommitFileStatus, string> = {
  added: 'Added',
  modified: 'Modified',
  deleted: 'Deleted',
  renamed: 'Renamed',
};

const STATUS_TONE: Record<CommitFileStatus, BadgeTone> = {
  added: 'success',
  modified: 'accent',
  deleted: 'danger',
  renamed: 'warning',
};

const SHORT = 7;

function relative(date: Date, locale: string): string {
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return format.format(seconds, 'second');
}

/**
 * A commit as one card: what it says, who made it, when, and which files it touched.
 *
 * The message is the heading because it is what the reader scans for; the hash is a fact beside it, and the
 * copy button takes the full forty characters even though seven are shown.
 */
export function Commit({
  message,
  hash,
  author,
  date,
  files = [],
  locale = 'en-US',
  className,
  ...props
}: CommitProps) {
  const short = hash.slice(0, SHORT);
  return (
    <article
      data-rdk-part={markedName('rdk-commit')}
      className={cx('rdk-commit', className)}
      {...props}
    >
      <header {...part('rdk-commit__header')}>
        <span
          {...part('rdk-commit__author')}
          aria-hidden='true'
        >
          {author.src ? (
            <img
              {...part('rdk-commit__avatar')}
              src={author.src}
              alt=''
            />
          ) : (
            (author.initials ?? author.name.slice(0, 2).toUpperCase())
          )}
        </span>
        <div {...part('rdk-commit__heading')}>
          <h4 {...part('rdk-commit__message')}>{message}</h4>
          <p {...part('rdk-commit__meta')}>
            <code {...part('rdk-commit__hash')}>{short}</code>
            <span>·</span>
            <span>{author.name}</span>
            <span>·</span>
            <time dateTime={date.toISOString()}>{relative(date, locale)}</time>
            {files.length ? (
              <>
                <span>·</span>
                <span>{files.length === 1 ? '1 file' : `${files.length} files`}</span>
              </>
            ) : null}
          </p>
        </div>
        <ClipboardButton
          iconOnly
          value={hash}
          label={`Copy commit hash ${short}`}
        />
      </header>
      {files.length ? (
        <ul {...part('rdk-commit__files')}>
          {files.map((file) => (
            <li
              key={file.path}
              {...part('rdk-commit__file')}
            >
              <Badge
                size='2xs'
                tone={STATUS_TONE[file.status]}
              >
                {STATUS_LABEL[file.status]}
              </Badge>
              <span {...part('rdk-commit__path')}>{file.path}</span>
              <span {...part('rdk-commit__counts')}>
                {file.additions ? <span {...part('rdk-commit__add')}>+{file.additions}</span> : null}
                {file.deletions ? <span {...part('rdk-commit__del')}>−{file.deletions}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
