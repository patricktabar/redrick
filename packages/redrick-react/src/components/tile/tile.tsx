import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './tile.css';

export interface TileProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The face of the tile: an icon, a logo, a screenshot. */
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** A number or a status in the corner. */
  meta?: ReactNode;
  /** Makes the whole tile a link target. Pass an `<a>` or a RAC `Link`'s props through `as`. */
  href?: string;
  /** `interactive` adds the hover and focus treatment; a static tile is a panel. */
  interactive?: boolean;
}

/**
 * A tile is a card that behaves like a link: one target, one title, everything else secondary. The whole
 * surface is clickable through the link overlay, so the title does not have to be the only hit area.
 */
const Tile = forwardRef<HTMLDivElement, TileProps>(function Tile(
  { className, media, title, description, meta, href, interactive = Boolean(href), children, ...props },
  ref,
) {
  const content = (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-tile')}
      className={cx('rdk-tile', className)}
      data-interactive={interactive || undefined}
      {...props}
    >
      {media ? <div {...part('rdk-tile__media')}>{media}</div> : null}
      <div {...part('rdk-tile__body')}>
        <div {...part('rdk-tile__head')}>
          <span {...part('rdk-tile__title')}>{title}</span>
          {meta ? <span {...part('rdk-tile__meta')}>{meta}</span> : null}
        </div>
        {description ? <p {...part('rdk-tile__description')}>{description}</p> : null}
        {children}
      </div>
    </div>
  );

  if (!href) return content;
  return (
    <a
      {...part('rdk-tile__anchor')}
      data-rdk-focus='control'
      href={href}
    >
      {content}
    </a>
  );
});

export { Tile };
