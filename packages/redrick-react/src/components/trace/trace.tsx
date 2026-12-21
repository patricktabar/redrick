import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconAlert, IconCheck, IconChevronRight } from '../../lib/icons.tsx';
import './trace.css';

export type TraceStatus = 'pending' | 'running' | 'error' | 'done';

export interface TraceProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /**
   * `steps` (default) is a list of what the agent did. `plan` adds a header that counts the finished steps.
   * `reasoning` draws one quiet line, for the model's own thinking rather than its calls.
   */
  variant?: 'steps' | 'plan' | 'reasoning';
  /** The line above the steps: `Researched in 3 steps`. Required in `plan`, where the count is the point. */
  summary?: ReactNode;
  /** Set by the app while the work is still happening; it changes the summary's tense, not its content. */
  status?: TraceStatus;
}

/**
 * What the agent did, one line per step, each opening onto what it returned.
 *
 * A step becomes a native `<details>` the moment it has output: the browser then gives keyboard support,
 * `aria-expanded` and find-in-page for free, which is three things a custom disclosure gets wrong first.
 */
export function Trace({ children, variant = 'steps', summary, status, className, ...props }: TraceProps) {
  return (
    <div
      data-rdk-part={markedName('rdk-trace')}
      className={cx('rdk-trace', className)}
      data-variant={variant}
      data-status={status}
      {...props}
    >
      {summary ? <p {...part('rdk-trace__summary')}>{summary}</p> : null}
      <ol {...part('rdk-trace__list')}>{children}</ol>
    </div>
  );
}

export interface TraceItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  /** The line itself, written in the tense of its state: "Searching…" while running, "Searched…" when done. */
  title: ReactNode;
  status?: TraceStatus;
  /** Replaces the status glyph — a tool's own icon, a file type. */
  icon?: ReactNode;
  /** What the step returned. Its presence is what makes the row expandable. */
  children?: ReactNode;
  /** Opens the output on mount, for the step the reader most likely wants. */
  defaultOpen?: boolean;
  /** A trailing detail: a duration, a count, a language. */
  meta?: ReactNode;
}

export function TraceItem({ title, status, icon, children, defaultOpen, meta, className, ...props }: TraceItemProps) {
  const glyph =
    icon ?? (status === 'done' ? <IconCheck size='sm' /> : status === 'error' ? <IconAlert size='sm' /> : null);

  const line = (
    <>
      <span
        {...part('rdk-trace__glyph')}
        data-status={status}
      >
        {status === 'running' && !icon ? (
          <span
            {...part('rdk-trace__pulse')}
            aria-hidden='true'
          />
        ) : (
          glyph
        )}
      </span>
      <span {...part('rdk-trace__title')}>{title}</span>
      {meta ? <span {...part('rdk-trace__meta')}>{meta}</span> : null}
    </>
  );

  if (!children) {
    return (
      <li
        data-rdk-part={markedName('rdk-trace__item')}
        className={cx('rdk-trace__item', className)}
        data-status={status}
        {...props}
      >
        <span
          {...part('rdk-trace__line')}
          data-rdk-focus='control'
        >
          {line}
        </span>
      </li>
    );
  }

  return (
    <li
      data-rdk-part={markedName('rdk-trace__item')}
      className={cx('rdk-trace__item', className)}
      data-status={status}
      {...props}
    >
      <details
        {...part('rdk-trace__details')}
        open={defaultOpen}
      >
        <summary
          {...part('rdk-trace__line')}
          data-rdk-focus='control'
        >
          {line}
          <IconChevronRight
            size='sm'
            {...part('rdk-trace__chevron')}
          />
        </summary>
        <div {...part('rdk-trace__output')}>{children}</div>
      </details>
    </li>
  );
}

Trace.Item = TraceItem;
