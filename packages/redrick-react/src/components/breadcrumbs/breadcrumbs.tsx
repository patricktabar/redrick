import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  Link as RACLink,
  type BreadcrumbProps,
  type BreadcrumbsProps,
  type LinkProps,
} from 'react-aria-components';
import { Children, forwardRef, isValidElement, type ReactElement } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Button } from '../button/button.tsx';
import { Popover } from '../popover/popover.tsx';
import './breadcrumbs.css';

export interface BreadcrumbsRootProps extends BreadcrumbsProps<object> {
  /**
   * Collapse a long path: keep the first item and the last `maxItems - 2`, and put the rest behind a
   * "…" that opens them. Counting items is deterministic; measuring width is a different feature and
   * needs its own answer for "what happens on resize".
   */
  maxItems?: number;
  /** Accessible name for the ellipsis control. */
  overflowLabel?: string;
}

const Root = forwardRef<HTMLOListElement, BreadcrumbsRootProps>(function BreadcrumbsRoot(
  { className, maxItems, overflowLabel = 'Show hidden pages', children, ...props },
  ref,
) {
  const items = (typeof children === 'function' ? [] : Children.toArray(children).filter(isValidElement)) as Array<
    ReactElement<{ children?: ReactElement }>
  >;
  const collapsed = typeof maxItems === 'number' && maxItems >= 3 && items.length > maxItems;
  const head = collapsed ? items.slice(0, 1) : items;
  const tail = collapsed ? items.slice(items.length - (maxItems - 2)) : [];
  const hidden = collapsed ? items.slice(1, items.length - (maxItems - 2)) : [];

  return (
    <RACBreadcrumbs
      ref={ref}
      data-rdk-part={markedName('rdk-breadcrumbs')}
      className={cx('rdk-breadcrumbs', className)}
      {...props}
    >
      {head}
      {collapsed ? (
        <Item {...part('rdk-breadcrumbs__more')}>
          <Popover.Trigger>
            <Button
              emphasis='ghost'
              size='sm'
              aria-label={overflowLabel}
              {...part('rdk-breadcrumbs__ellipsis')}
            >
              …
            </Button>
            {/* The trigger needs the overlay wrapper: a bare dialog renders in the flow of the list. */}
            <Popover.Root placement='bottom start'>
              <Popover.Panel>
                <ol {...part('rdk-breadcrumbs__hidden')}>
                  {hidden.map((item, index) => (
                    <li key={index}>{item.props.children}</li>
                  ))}
                </ol>
              </Popover.Panel>
            </Popover.Root>
          </Popover.Trigger>
        </Item>
      ) : null}
      {tail}
    </RACBreadcrumbs>
  );
});

const Item = forwardRef<HTMLLIElement, BreadcrumbProps>(function BreadcrumbsItem({ className, ...props }, ref) {
  return (
    <RACBreadcrumb
      ref={ref}
      data-rdk-part={markedName('rdk-breadcrumbs__item')}
      className={(renderProps) =>
        cx('rdk-breadcrumbs__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Link = forwardRef<HTMLAnchorElement, LinkProps>(function BreadcrumbsLink({ className, ...props }, ref) {
  return (
    <RACLink
      ref={ref}
      data-rdk-part={markedName('rdk-breadcrumbs__link')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-breadcrumbs__link', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const Breadcrumbs = { Root, Item, Link };
