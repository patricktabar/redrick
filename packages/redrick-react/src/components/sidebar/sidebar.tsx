import {
  Button as RACButton,
  Dialog as RACDialog,
  DialogTrigger as RACDialogTrigger,
  Heading as RACHeading,
  Link as RACLink,
  Popover as RACPopover,
  type ButtonProps,
  type LinkProps,
} from 'react-aria-components';
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronRight, IconMenu, IconSidebar, IconX } from '../../lib/icons.tsx';
import { useAppShellContext } from '../app-shell/app-shell.tsx';
import { Sheet } from '../sheet/sheet.tsx';
import './sidebar.css';

/**
 * How the rail reads against the content. Elevation in this system is a surface plus an edge, not a
 * stack of shadows, so a tone is a choice between three existing surfaces:
 *
 * - `sunken` — darker than the page, a hairline on the trailing edge. The chrome around the sheet.
 * - `raised` — lighter than the page, with the one shadow panels already carry. A tool above the sheet.
 * - `plain` — the page's own surface, separated only by the border. The quietest, for dense navigation.
 * - `glass` — opt-in only, and gated; see the constraints on `SidebarRootProps['tone']`.
 */
export type SidebarTone = 'sunken' | 'raised' | 'plain' | 'glass';

/**
 * The ink of a section heading. A group heading is a role, not a decoration: `label` is the same
 * support colour the page eyebrow is set in (`--rdk-color-fg-label`), so a rail and the page under it
 * read as one system. `subtle` is the old grey and stays reachable for a consumer that wants the
 * heading to recede; `accent` for one that reads the group as the place the accent belongs.
 */
export type SidebarSectionLabelTone = 'label' | 'accent' | 'subtle';

export interface SidebarLabels {
  /** Icon button that opens the sheet, when the shell is narrow. */
  open?: string;
  /** The sheet's close button. */
  close?: string;
  /** The toggle's visible label when the rail is expanded. */
  collapse?: string;
  /** The toggle's visible label when the rail is collapsed. */
  expand?: string;
}

const DEFAULT_LABELS: Required<SidebarLabels> = {
  open: 'Open navigation',
  close: 'Close navigation',
  collapse: 'Collapse navigation',
  expand: 'Expand navigation',
};

interface SidebarContextValue {
  collapsed: boolean;
  labels: Required<SidebarLabels>;
  sectionLabelTone: SidebarSectionLabelTone;
  setCollapsed: (next: boolean) => void;
  bodyId: string;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

const useSidebarContext = (): SidebarContextValue => {
  const value = useContext(SidebarContext);
  if (!value) throw new Error('Sidebar parts must be rendered inside <Sidebar.Root>.');
  return value;
};

export interface SidebarRootProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Controlled collapse. The app owns this when it persists the choice. */
  collapsed?: boolean;
  /** Starting state when uncontrolled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Defaults follow the scheme: `sunken` in light, `raised` in dark, chosen in CSS. */
  tone?: SidebarTone;
  /**
   * The ink of every `Sidebar.Section` heading. Default `label` — the support colour the page eyebrow
   * uses (`--rdk-color-fg-label`), because a group heading is the same kind of thing as an eyebrow.
   *
   * This is a tone of *text*, and deliberately not the `tone` prop above, which chooses the rail's
   * surface. `accent` is legitimate for a product that reads the group as the accent's territory;
   * `subtle` is the grey this label used to be, kept for anyone who wants the heading to recede.
   */
  sectionLabelTone?: SidebarSectionLabelTone;
  /** Accessible name of the navigation landmark. */
  label?: string;
  /**
   * Every word the chrome speaks, so a product is not stuck with English.
   *
   * These are the strings a screen reader announces and a sighted user reads on the rail: the trigger that opens
   * the sheet, the sheet's close, and the toggle that collapses and expands. `Collapse navigation` on screen in an
   * Italian UI is the same defect as an English `Remove` on a tag.
   */
  labels?: SidebarLabels;
  /**
   * Force the sheet presentation. Normally the `AppShell` decides from its own inline size; this is
   * for a sidebar rendered outside a shell, or in a test that cannot measure.
   */
  narrow?: boolean;
  /** Content for the bottom block, above the collapse toggle. */
  footer?: ReactNode;
  /** Whether the footer renders the family's collapse toggle. Default `true`; see `SidebarFooterProps`. */
  showCollapseToggle?: boolean;
  children: ReactNode;
}

/**
 * Navigation that can stand aside. Expanded it is a list of destinations with their labels; collapsed
 * it is a rail of icons where every destination is still one click away, and the tooltip carries the
 * word the icon lost.
 *
 * The toggle lives in the footer, which is pinned to the bottom of the rail: collapsing changes the
 * width and hides the labels, never the position of the control that undoes it.
 */
const Root = forwardRef<HTMLElement, SidebarRootProps>(function SidebarRoot(
  {
    className,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    tone,
    sectionLabelTone = 'label',
    label = 'Primary',
    labels,
    narrow,
    footer,
    showCollapseToggle,
    children,
    ...props
  },
  ref,
) {
  const appShell = useAppShellContext();
  const isNarrow = narrow ?? appShell.narrow;
  const bodyId = useId();
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isControlled = collapsed !== undefined;
  const isCollapsed = isControlled ? collapsed : internalCollapsed;

  const setCollapsed = (next: boolean) => {
    if (!isControlled) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  /* One chip for the whole rail: the pointer moves, the element does not get rebuilt per item. */
  const resolvedLabels = { ...DEFAULT_LABELS, ...labels };
  const [tip, setTip] = useState<{ label: string; y: number } | null>(null);
  const tipItem = useRef<HTMLElement | null>(null);

  const showTip = (target: EventTarget | null) => {
    if (!isCollapsed) return;
    const item = (target as HTMLElement | null)?.closest('.rdk-sidebar__item');
    if (!(item instanceof HTMLElement)) return;
    if (tipItem.current === item) return;
    const text = item.querySelector('.rdk-sidebar__label')?.textContent?.trim();
    if (!text) return;
    /*
     * Measured against the rail, not against the row's list: the chip is positioned inside the rail
     * (`position: relative` on `.rdk-sidebar`), and a row may live in the body or in the footer. The
     * block is read off the row itself, so neither is privileged and there is no second ref to keep.
     */
    const rail = item.closest('.rdk-sidebar');
    if (!(rail instanceof HTMLElement)) return;
    const itemBox = item.getBoundingClientRect();
    const railBox = rail.getBoundingClientRect();
    tipItem.current = item;
    setTip({ label: text, y: itemBox.top - railBox.top + itemBox.height / 2 });
  };

  const hideTip = () => {
    tipItem.current = null;
    setTip(null);
  };

  /* A tooltip is a property of the rail: expanding the sidebar makes every label readable, so a chip
   * left over from the rail is simply not rendered. */
  const visibleTip = isCollapsed ? tip : null;

  if (isNarrow) {
    /* The sheet is always expanded: a rail has no width to collapse into, and the panel is temporary. */
    return (
      <SidebarContext.Provider value={{ collapsed: false, labels: resolvedLabels, sectionLabelTone, setCollapsed, bodyId }}>
        <Sheet.Trigger>
          <RACButton
            {...part('rdk-sidebar__trigger')}
            data-rdk-focus='control'
            aria-label={resolvedLabels.open}
          >
            <IconMenu />
          </RACButton>
          <Sheet.Overlay
            side='left'
            isDismissable
          >
            <Sheet.Panel {...part('rdk-sidebar__sheet')}>
              {({ close }) => (
                <>
                  <Sheet.Header>
                    <Sheet.Title>{label}</Sheet.Title>
                    <Sheet.Close
                      aria-label={resolvedLabels.close}
                      onPress={close}
                    >
                      <IconX />
                    </Sheet.Close>
                  </Sheet.Header>
                  <nav
                    ref={ref}
                    aria-label={label}
                    data-rdk-part={markedName('rdk-sidebar')}
                    className={cx('rdk-sidebar', 'rdk-sidebar--sheet', className)}
                    data-tone={tone}
                    {...props}
                  >
                    <div {...part('rdk-sidebar__body')}>{children}</div>
                    {footer ? <div {...part('rdk-sidebar__footer-static')}>{footer}</div> : null}
                  </nav>
                </>
              )}
            </Sheet.Panel>
          </Sheet.Overlay>
        </Sheet.Trigger>
      </SidebarContext.Provider>
    );
  }

  return (
    <SidebarContext.Provider value={{ collapsed: isCollapsed, labels: resolvedLabels, sectionLabelTone, setCollapsed, bodyId }}>
      <nav
        ref={ref}
        aria-label={label}
        data-rdk-part={markedName('rdk-sidebar')}
        className={cx('rdk-sidebar', className)}
        data-collapsed={isCollapsed ? 'true' : undefined}
        data-tone={tone}
        {...props}
        onPointerOver={(event) => showTip(event.target)}
        onPointerOut={(event) => {
          if (tipItem.current && !tipItem.current.contains(event.relatedTarget as Node | null)) hideTip();
        }}
        onPointerLeave={hideTip}
        onFocus={(event) => showTip(event.target)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hideTip();
        }}
      >
        <div
          {...part('rdk-sidebar__body')}
          id={bodyId}
        >
          {children}
        </div>
        <Footer showCollapseToggle={showCollapseToggle}>{footer}</Footer>
        <div
          {...part('rdk-sidebar__tooltip')}
          role='tooltip'
          aria-hidden='true'
          data-visible={visibleTip ? 'true' : undefined}
          style={{ '--rdk-sidebar-tooltip-y': `${visibleTip?.y ?? 0}px` } as CSSProperties}
        >
          {visibleTip?.label}
        </div>
      </nav>
    </SidebarContext.Provider>
  );
});

export interface SidebarSectionProps extends HTMLAttributes<HTMLElement> {
  /** The group heading. Visually hidden in rail mode, still the section's accessible name. */
  label: string;
}

const Section = forwardRef<HTMLElement, SidebarSectionProps>(function SidebarSection(
  { className, label, children, ...props },
  ref,
) {
  const id = useId();
  const { sectionLabelTone } = useSidebarContext();
  return (
    <section
      ref={ref}
      data-rdk-part={markedName('rdk-sidebar__section')}
      className={cx('rdk-sidebar__section', className)}
      aria-labelledby={id}
      {...props}
    >
      <h2
        {...part('rdk-sidebar__section-label')}
        id={id}
        data-section-label-tone={sectionLabelTone}
      >
        {label}
      </h2>
      <ul
        role='list'
        {...part('rdk-sidebar__list')}
      >
        {children}
      </ul>
    </section>
  );
});

export interface SidebarItemProps extends Omit<LinkProps, 'href'> {
  /** The glyph that survives the collapse. */
  icon?: ReactNode;
  /** The destination's name. Visually hidden in rail mode; always the accessible name. */
  label: ReactNode;
  /** Marks the current page. Sets `aria-current='page'` and the accent surface. Ignored by an acting row. */
  isCurrent?: boolean;
  /** A count, a badge — anything that belongs to the row but is not its name. */
  trailing?: ReactNode;
  /**
   * Where the row goes. Omit it and the row *acts* instead of navigating: same box, same tokens, same marker, but rendered
   * as a button. «Notifiche» and «Proponi una modifica» open a panel, and before this they had no row in the family — the
   * alternatives were a lookalike `Button`, which is the fork this migration keeps deleting, or an anchor that lies about
   * being a link.
   */
  href?: LinkProps['href'];
}

const Item = forwardRef<HTMLAnchorElement | HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { className, icon, label, isCurrent = false, trailing, href, ...props },
  ref,
) {
  const content = (
    <>
      {icon ? <span {...part('rdk-sidebar__icon')}>{icon}</span> : null}
      <span {...part('rdk-sidebar__label')}>{label}</span>
      {trailing ? <span {...part('rdk-sidebar__trailing')}> {trailing}</span> : null}
    </>
  );

  return (
    <li {...part('rdk-sidebar__row')}>
      {href === undefined ? (
        <RACButton
          ref={ref as Ref<HTMLButtonElement>}
          data-rdk-part={markedName('rdk-sidebar__item')}
          data-rdk-focus='control'
          className={(renderProps) =>
            cx('rdk-sidebar__item', typeof className === 'function' ? className(renderProps as never) : className)
          }
          {...(props as Omit<ButtonProps, 'className' | 'children'>)}
        >
          {content}
        </RACButton>
      ) : (
        <RACLink
          ref={ref as Ref<HTMLAnchorElement>}
          data-rdk-part={markedName('rdk-sidebar__item')}
          data-rdk-focus='control'
          className={(renderProps) =>
            cx('rdk-sidebar__item', typeof className === 'function' ? className(renderProps) : className)
          }
          href={href}
          aria-current={isCurrent ? 'page' : undefined}
          {...props}
        >
          {content}
        </RACLink>
      )}
    </li>
  );
});

export interface SidebarGroupProps {
  /** Name of the nested section. Becomes the flyout's title in rail mode. */
  label: string;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * A nested section. Expanded it is a labelled block inside the list; collapsed it cannot expand
 * inline — there is no width to expand into — so the label becomes a button that opens the same items
 * in a popover to the side of the rail.
 */
const Group = forwardRef<HTMLLIElement, SidebarGroupProps>(function SidebarGroup(
  { className, label, icon, children },
  ref,
) {
  const { collapsed } = useSidebarContext();

  if (collapsed) {
    return (
      <li
        ref={ref}
        data-rdk-part={markedName('rdk-sidebar__row')}
        className={cx('rdk-sidebar__row', 'rdk-sidebar__group', className)}
      >
        <RACDialogTrigger>
          <RACButton
            {...part('rdk-sidebar__item')}
            data-rdk-focus='control'
            aria-label={label}
          >
            {icon ? <span {...part('rdk-sidebar__icon')}>{icon}</span> : null}
            <span {...part('rdk-sidebar__label')}>{label}</span>
            <IconChevronRight {...part('rdk-sidebar__group-chevron')} />
          </RACButton>
          <RACPopover
            {...part('rdk-sidebar__flyout')}
            placement='right'
            offset={8}
          >
            <RACDialog {...part('rdk-sidebar__flyout-panel')}>
              <RACHeading
                slot='title'
                {...part('rdk-sidebar__flyout-title')}
              >
                {label}
              </RACHeading>
              <ul
                role='list'
                {...part('rdk-sidebar__list')}
              >
                {children}
              </ul>
            </RACDialog>
          </RACPopover>
        </RACDialogTrigger>
      </li>
    );
  }

  return (
    <li
      ref={ref}
      data-rdk-part={markedName('rdk-sidebar__row')}
      className={cx('rdk-sidebar__row', className)}
    >
      <div
        {...part('rdk-sidebar__group')}
        role='group'
        aria-label={label}
      >
        <div {...part('rdk-sidebar__group-label')}>
          {icon ? <span {...part('rdk-sidebar__icon')}>{icon}</span> : null}
          <span>{label}</span>
        </div>
        <ul
          role='list'
          {...part('rdk-sidebar__list')}
        >
          {children}
        </ul>
      </div>
    </li>
  );
});

export interface SidebarFooterProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /**
   * Whether the family renders its own collapse toggle. Default `true`. A consumer whose collapse control lives in the top
   * bar sets this `false` and keeps the footer's layout and pinning — the alternative was composing a lookalike footer div.
   * If nobody renders one, the rail can be collapsed and never expanded, so `Root` also refuses `collapsed` without it.
   */
  showCollapseToggle?: boolean;
}

/**
 * The bottom block. `Root` appends the collapse toggle after whatever is put here, so the control keeps its position whether
 * the rail is expanded or not — unless `showCollapseToggle` is false, in which case the block is yours alone.
 */
const Footer = forwardRef<HTMLDivElement, SidebarFooterProps>(function SidebarFooter(
  { className, children, showCollapseToggle = true, ...props },
  ref,
) {
  const { collapsed, labels, setCollapsed, bodyId } = useSidebarContext();
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-sidebar__footer')}
      className={cx('rdk-sidebar__footer', className)}
      {...props}
    >
      {children}
      {showCollapseToggle ? (
        <RACButton
          {...part('rdk-sidebar__toggle', 'rdk-sidebar__item')}
          data-rdk-focus='control'
          aria-expanded={!collapsed}
          aria-controls={bodyId}
          onPress={() => setCollapsed(!collapsed)}
        >
          <span {...part('rdk-sidebar__icon')}>
            <IconSidebar />
          </span>
          <span {...part('rdk-sidebar__label')}>{collapsed ? labels.expand : labels.collapse}</span>
        </RACButton>
      ) : null}
    </div>
  );
});

export const Sidebar = { Root, Section, Item, Group, Footer };
