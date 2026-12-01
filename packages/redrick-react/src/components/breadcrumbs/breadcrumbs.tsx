import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  Link as RACLink,
  type BreadcrumbProps,
  type BreadcrumbsProps,
  type LinkProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './breadcrumbs.css';

const Root = forwardRef<HTMLOListElement, BreadcrumbsProps<object>>(function BreadcrumbsRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACBreadcrumbs
      ref={ref}
      className={cx('rdk-breadcrumbs', className)}
      {...props}
    />
  );
});

const Item = forwardRef<HTMLLIElement, BreadcrumbProps>(function BreadcrumbsItem({ className, ...props }, ref) {
  return (
    <RACBreadcrumb
      ref={ref}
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
      className={(renderProps) =>
        cx('rdk-breadcrumbs__link', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const Breadcrumbs = { Root, Item, Link };
