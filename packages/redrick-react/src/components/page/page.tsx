import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Button } from '../button/button.tsx';
import { Menu } from '../menu/menu.tsx';
import { IconMore } from '../../lib/icons.tsx';
import './page.css';

export interface PageProps extends HTMLAttributes<HTMLDivElement> {
  /** `wide` lifts the 1200px ceiling: for a data table or a board, where columns are the point. */
  width?: 'default' | 'wide' | 'full';
}

/**
 * The shell every screen sits in: a measure, a rhythm, and the two paddings that make a page look like a
 * page instead of a component gallery. It sets nothing else — the header, the toolbar and the content are
 * still yours to compose.
 */
const PageRoot = forwardRef<HTMLDivElement, PageProps>(function Page({ className, width = 'default', ...props }, ref) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-page')}
      className={cx('rdk-page', className)}
      data-width={width}
      {...props}
    />
  );
});

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The trail above the title. A node, because the last crumb is usually a menu. */
  breadcrumbs?: ReactNode;
  /**
   * A label for the page, above the title: the section, the record type, the workspace. Not a crumb — a page can carry
   * both a trail and an eyebrow, and the eyebrow names what you are looking at rather than the path you took.
   */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Statuses, tags, owner — anything that qualifies the title without competing with it. */
  metadata?: ReactNode;
  /** Buttons. One primary at most. */
  actions?: ReactNode;
  /**
   * Everything that is not the one action: `Menu.Item` children, rendered behind an icon-only trigger after
   * `actions`. A header with two buttons beside a long title has nowhere to put them at 400px.
   */
  overflowActions?: ReactNode;
  /** Accessible name of the overflow trigger. */
  overflowLabel?: string;
  /** Tabs or a filter bar, directly under the title, touching the divider. */
  tabs?: ReactNode;
  /** Show the hairline between header and content. On by default: a page needs a horizon. */
  divider?: boolean;
}

const PageHeader = forwardRef<HTMLDivElement, PageHeaderProps>(function PageHeader(
  {
    className,
    breadcrumbs,
    eyebrow,
    title,
    description,
    metadata,
    actions,
    overflowActions,
    overflowLabel,
    tabs,
    divider = true,
    ...props
  },
  ref,
) {
  return (
    <header
      ref={ref as React.Ref<HTMLElement>}
      data-rdk-part={markedName('rdk-page__header')}
      className={cx('rdk-page__header', className)}
      data-divider={divider || undefined}
      {...(props as HTMLAttributes<HTMLElement>)}
    >
      {breadcrumbs ? <div {...part('rdk-page__breadcrumbs')}>{breadcrumbs}</div> : null}
      {eyebrow ? (
        <span
          {...part('rdk-page__eyebrow')}
          data-role='overline'
        >
          {eyebrow}
        </span>
      ) : null}
      <div {...part('rdk-page__title-row')}>
        <div {...part('rdk-page__titles')}>
          <h1 {...part('rdk-page__title')}>{title}</h1>
          {description ? <p {...part('rdk-page__description')}>{description}</p> : null}
        </div>
        {actions || overflowActions ? (
          <div {...part('rdk-page__actions')}>
            {actions}
            {overflowActions ? (
              <Menu.Trigger>
                <Button
                  emphasis='outline'
                  isIconOnly
                  aria-label={overflowLabel ?? 'More actions'}
                >
                  <IconMore />
                </Button>
                <Menu.Popover>
                  <Menu.Root>{overflowActions}</Menu.Root>
                </Menu.Popover>
              </Menu.Trigger>
            ) : null}
          </div>
        ) : null}
      </div>
      {metadata ? <div {...part('rdk-page__metadata')}>{metadata}</div> : null}
      {tabs ? <div {...part('rdk-page__tabs')}>{tabs}</div> : null}
    </header>
  );
});

export interface PageContentProps extends HTMLAttributes<HTMLDivElement> {
  /** `grid` for cards and boards, `stack` for prose and forms. */
  layout?: 'stack' | 'grid';
}

const PageContent = forwardRef<HTMLDivElement, PageContentProps>(function PageContent(
  { className, layout = 'stack', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-page__content')}
      className={cx('rdk-page__content', className)}
      data-layout={layout}
      {...props}
    />
  );
});

export const Page = { Root: PageRoot, Header: PageHeader, Content: PageContent };
