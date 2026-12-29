import { Children, cloneElement, isValidElement, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react';
import './tabs-nav.css';

/**
 * Server-safe navigation tabs.
 *
 * A route switch is not a tab: it has no panel, no `role="tab"` and no `aria-controls` — the route is the panel.
 * This module is deliberately its own entry point because `Tabs` is a client module (React Aria owns focus,
 * selection and the measured indicator). NavTabs shares only the stylesheet (`rdk-tabs__*`), so the bar keeps the
 * family's horizon and spacing while importing it from a Server Component promotes nothing: no `'use client'`,
 * no hooks, no state.
 */
export type NavTabsSize = 'sm' | 'md' | 'lg';

type ClassValue = string | false | null | undefined;

const cx = (...values: ClassValue[]) => values.filter(Boolean).join(' ');

/** Local copy of `lib/part.ts`: importing a stamped client module would drag the boundary back in. */
const part = (token: string, ...rest: ClassValue[]) => ({
  className: cx(token, ...rest),
  'data-rdk-part': token.replace(/^rdk-/, ''),
});

export interface NavTabsRootProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
  /** Follows the control ladder of `Tabs`: sm / md / lg. */
  size?: NavTabsSize;
  children?: ReactNode;
}

function Root({ className, size = 'md', children, ...props }: NavTabsRootProps) {
  return (
    <nav
      {...props}
      data-size={size}
      data-variant='line'
      {...part('rdk-tabs', className)}
    >
      <div
        {...part('rdk-tabs__bar')}
        data-compact='true'
      >
        <div {...part('rdk-tabs__list')}>{children}</div>
      </div>
    </nav>
  );
}

export interface NavTabsLinkProps extends Omit<ComponentPropsWithoutRef<'a'>, 'children'> {
  /** Marks this link as the current page (`aria-current="page"`), which draws the CSS underline. */
  current?: boolean;
  /** Renders the single child element (a framework link) with the tab's props merged into it. */
  asChild?: boolean;
  children?: ReactNode;
}

function Link({ current = false, className, children, asChild = false, ...props }: NavTabsLinkProps) {
  const tabProps = {
    ...props,
    'aria-current': current ? 'page' : props['aria-current'],
    ...part('rdk-tabs__tab', className),
    'data-rdk-focus': 'control',
  };
  if (asChild) {
    const child = Children.only(children);
    if (isValidElement(child)) {
      const childProps = (child as ReactElement<Record<string, unknown>>).props;
      const childClass = typeof childProps.className === 'string' ? childProps.className : undefined;
      return cloneElement(child as ReactElement<Record<string, unknown>>, {
        ...tabProps,
        className: cx(tabProps.className, childClass),
      });
    }
  }
  return <a {...tabProps}>{children}</a>;
}

export const NavTabs = { Root, Link };
