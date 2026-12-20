import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './description-list.css';

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  children: ReactNode;
  /**
   * `stacked` puts the term above its details, `inline` beside it, `columns` flows pairs into a grid.
   * The three are the same data; only the reading rhythm changes.
   */
  layout?: 'stacked' | 'inline' | 'columns';
  /** Column count for `columns`; ignored otherwise. */
  columns?: 1 | 2 | 3;
}

/**
 * `dl` / `dt` / `dd`, not a table and not a stack of divs: a description list is what this is, and the
 * semantics are what makes "Owner: Ada Lovelace" a pair rather than two unrelated strings.
 */
const DescriptionListRoot = forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { className, children, layout = 'inline', columns = 2, ...props },
  ref,
) {
  return (
    <dl
      ref={ref}
      data-rdk-part={markedName('rdk-description-list')}
      className={cx('rdk-description-list', className)}
      data-layout={layout}
      data-columns={layout === 'columns' ? columns : undefined}
      {...props}
    >
      {children}
    </dl>
  );
});

export interface DescriptionListItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  term: ReactNode;
  /** The value. `null` renders an em dash: an empty cell is not the same as an absent one. */
  details?: ReactNode;
  /** A hint under the value: a timestamp, a unit, a source. */
  hint?: ReactNode;
}

const DescriptionListItem = forwardRef<HTMLDivElement, DescriptionListItemProps>(function DescriptionListItem(
  { className, term, details, hint, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-description-list__item')}
      className={cx('rdk-description-list__item', className)}
      {...props}
    >
      <dt {...part('rdk-description-list__term')}>{term}</dt>
      <dd {...part('rdk-description-list__details')}>
        {details ?? <span {...part('rdk-description-list__empty')}>—</span>}
        {hint ? <span {...part('rdk-description-list__hint')}>{hint}</span> : null}
      </dd>
    </div>
  );
});

export const DescriptionList = { Root: DescriptionListRoot, Item: DescriptionListItem };
