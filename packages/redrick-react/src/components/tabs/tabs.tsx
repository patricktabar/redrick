import {
  Tab as RACTab,
  TabListStateContext,
  TabList as RACTabList,
  TabPanel as RACTabPanel,
  TabPanels as RACTabPanels,
  Tabs as RACTabs,
  type TabListProps,
  type TabPanelProps,
  type TabPanelsProps,
  type TabProps,
  type TabsProps,
} from 'react-aria-components';
import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocale } from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { useSlidingIndicator } from '../../lib/use-sliding-indicator.ts';
import { Menu } from '../menu/menu.tsx';
import './tabs.css';

export type TabsVariant = 'line' | 'enclosed' | 'soft';
export type TabsSize = 'sm' | 'md' | 'lg';

export interface TabsRootProps extends TabsProps {
  /** `line` draws the sliding underline; `enclosed` and `soft` fill the selected tab instead. */
  variant?: TabsVariant;
  size?: TabsSize;
}

/**
 * The list lives below Root and has to know whether the underline is part of the variant at all.
 * `enclosed` fills the selected tab with a pill inside its track, so it must not paint the
 * indicator: the hook writes opacity inline, which would otherwise beat any stylesheet rule
 * trying to hide it. `line` and `soft` keep the sliding underline.
 */
const TabsVariantContext = createContext<TabsVariant>('line');

const Root = forwardRef<HTMLDivElement, TabsRootProps>(function TabsRoot(
  { className, variant = 'line', size = 'md', children, ...props },
  ref,
) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <RACTabs
        ref={ref}
        data-variant={variant}
        data-size={size}
        data-rdk-part={markedName('rdk-tabs')}
        className={(renderProps) => cx('rdk-tabs', typeof className === 'function' ? className(renderProps) : className)}
        {...props}
      >
        {children}
      </RACTabs>
    </TabsVariantContext.Provider>
  );
});

interface ListProps extends TabListProps<object> {
  /**
   * Label for the overflow menu. When given, the list renders as a bar with a "More" trigger that
   * appears only if the tabs do not fit — the menu jumps to any tab, including the ones scrolled out.
   */
  moreLabel?: string;
}

/**
 * Tabs keep their own scrolling; the menu is a jump list, not a second home for tabs. Hiding the
 * overflowed tabs instead would leave them in React Aria's collection, so the arrow keys would move
 * the selection to tabs nobody can see.
 */
const List = forwardRef<HTMLDivElement, ListProps>(function TabsList(
  { className, moreLabel, children, ...props },
  ref,
) {
  const state = useContext(TabListStateContext);
  const variant = useContext(TabsVariantContext);
  const showIndicator = variant !== 'enclosed';
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const [overflowing, setOverflowing] = useState(false);

  const { direction } = useLocale();
  const measuredIndicatorRef = useSlidingIndicator({
    containerRef: barRef,
    listRef,
    activeSelector: '[role="tab"][aria-selected="true"]',
    // The variant belongs here: toggling line → enclosed → line unmounts and remounts the indicator,
    // and the hook has to measure the new element when it comes back.
    dependency: `${String(state?.selectedKey)}:${variant}`,
    direction: direction === 'rtl' ? 'rtl' : 'ltr',
  });
  // One ref, two owners: the hook writes the transform, the JSX keeps the element identity.
  const attachIndicator = (node: HTMLSpanElement | null) => {
    indicatorRef.current = node;
    measuredIndicatorRef.current = node;
  };

  useEffect(() => {
    if (!moreLabel) return;
    const node = listRef.current;
    if (!node) return;
    // The trigger takes space itself, so a strict comparison flips between "fits" and "needs a menu"
    // forever. Ignore overflow smaller than the space the trigger would consume.
    const measure = () => setOverflowing(node.scrollWidth - node.clientWidth > 32);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [moreLabel, children]);

  /*
   * A tab can be selected by an arrow key while it is scrolled out of sight: the underline then follows it past the edge
   * of the list and the reader loses the tab and the marker together. Selecting or focusing a tab brings it into view,
   * and the indicator re-measures on the scroll, so the two never separate.
   */
  const reveal = (node: HTMLElement | null) => {
    const list = listRef.current;
    if (!node || !list) return;
    const listRect = list.getBoundingClientRect();
    const itemRect = node.getBoundingClientRect();
    if (getComputedStyle(list).flexDirection === 'column') {
      if (itemRect.top < listRect.top) list.scrollTop -= listRect.top - itemRect.top;
      else if (itemRect.bottom > listRect.bottom) list.scrollTop += itemRect.bottom - listRect.bottom;
      return;
    }
    if (itemRect.left < listRect.left) list.scrollLeft -= listRect.left - itemRect.left;
    else if (itemRect.right > listRect.right) list.scrollLeft += itemRect.right - listRect.right;
  };

  useEffect(() => {
    reveal(listRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? null);
  }, [state?.selectedKey]);

  // Manual activation moves focus without selecting; the focused tab has to be visible either way. React Aria's
  // TabListProps does not declare a focus handler, so the listener is attached to the element itself.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const onFocusIn = (event: FocusEvent) => {
      const tab = (event.target as HTMLElement | null)?.closest<HTMLElement>('[role="tab"]');
      if (tab) reveal(tab);
    };
    list.addEventListener('focusin', onFocusIn);
    return () => list.removeEventListener('focusin', onFocusIn);
  }, []);

  // A render-prop collection has no elements to read labels from; the menu only supports plain tabs.
  const tabs = (typeof children === 'function' ? [] : Children.toArray(children).filter(isValidElement)) as Array<{
    props: { id?: string; children?: ReactNode };
  }>;

  const list = (
    <RACTabList
      ref={(node) => {
        listRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
      }}
      data-rdk-part={markedName('rdk-tabs__list')}
      className={(renderProps) =>
        cx('rdk-tabs__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACTabList>
  );

  const indicator = showIndicator ? (
    <span
      ref={attachIndicator}
      {...part('rdk-tabs__indicator')}
      aria-hidden='true'
    />
  ) : null;

  if (!moreLabel) {
    return (
      <div
        ref={barRef}
        {...part('rdk-tabs__bar')}
        data-compact='true'
      >
        {list}
        {indicator}
      </div>
    );
  }

  return (
    <div
      ref={barRef}
      {...part('rdk-tabs__bar')}
    >
      {list}
      {overflowing ? (
        <Menu.Trigger>
          <Menu.Button
            {...part('rdk-tabs__more')}
            aria-label={moreLabel}
          >
            ···
          </Menu.Button>
          <Menu.Popover placement='bottom end'>
            <Menu.Root>
              {tabs.map((tab) => (
                <Menu.Item
                  key={String(tab.props.id)}
                  id={String(tab.props.id)}
                  onAction={() => state?.setSelectedKey(String(tab.props.id))}
                >
                  {tab.props.children}
                </Menu.Item>
              ))}
            </Menu.Root>
          </Menu.Popover>
        </Menu.Trigger>
      ) : null}
      {indicator}
    </div>
  );
});

const Tab = forwardRef<HTMLDivElement, TabProps>(function TabsTab({ className, ...props }, ref) {
  return (
    <RACTab
      ref={ref}
      data-rdk-part={markedName('rdk-tabs__tab')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-tabs__tab', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Panel = forwardRef<HTMLDivElement, TabPanelProps>(function TabsPanel({ className, ...props }, ref) {
  return (
    <RACTabPanel
      ref={ref}
      data-rdk-part={markedName('rdk-tabs__panel')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-tabs__panel', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Panels = forwardRef<HTMLDivElement, TabPanelsProps<object>>(function TabsPanels({ className, ...props }, ref) {
  return (
    <RACTabPanels
      ref={ref}
      data-rdk-part={markedName('rdk-tabs__panels')}
      className={cx('rdk-tabs__panels', className)}
      {...props}
    />
  );
});

export const Tabs = { Root, List, Tab, Panel, Panels };
export type { TabsProps };
