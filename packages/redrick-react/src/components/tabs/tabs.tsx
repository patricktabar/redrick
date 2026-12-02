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
import { Children, forwardRef, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { Menu } from '../menu/menu.tsx';
import './tabs.css';

export type TabsVariant = 'line' | 'enclosed' | 'soft';
export type TabsSize = 'sm' | 'md' | 'lg';

export interface TabsRootProps extends TabsProps {
  /** `line` draws the sliding underline; `enclosed` and `soft` fill the selected tab instead. */
  variant?: TabsVariant;
  size?: TabsSize;
}

const Root = forwardRef<HTMLDivElement, TabsRootProps>(function TabsRoot(
  { className, variant = 'line', size = 'md', ...props },
  ref,
) {
  return (
    <RACTabs
      ref={ref}
      data-variant={variant}
      data-size={size}
      className={(renderProps) => cx('rdk-tabs', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    />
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
const List = forwardRef<HTMLDivElement, ListProps>(function TabsList({ className, moreLabel, children, ...props }, ref) {
  const state = useContext(TabListStateContext);
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    const indicator = indicatorRef.current;
    if (!list || !bar || !indicator) return;

    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!tab) return;
      const barRect = bar.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const vertical = getComputedStyle(list).flexDirection === 'column';
      indicator.dataset.orientation = vertical ? 'vertical' : 'horizontal';

      if (vertical) {
        const offset = tabRect.top - barRect.top + list.scrollTop;
        indicator.style.transform = `translateY(${offset}px) scaleY(${tabRect.height / barRect.height})`;
      } else {
        indicator.style.transform = `translateX(${tabRect.left - barRect.left + list.scrollLeft}px) scaleX(${tabRect.width / barRect.width})`;
      }
    };

    // Twice: once now, once after layout settles — fonts and the trigger's own width land later than
    // the selection does, and a 2px overshoot on the underline is visible.
    measure();
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    if (indicator.parentElement) observer.observe(indicator.parentElement);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [state?.selectedKey]);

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
      className={(renderProps) =>
        cx('rdk-tabs__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACTabList>
  );

  const indicator = (
    <span
      ref={indicatorRef}
      className='rdk-tabs__indicator'
      aria-hidden='true'
    />
  );

  if (!moreLabel) {
    return (
      <div
        ref={barRef}
        className='rdk-tabs__bar'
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
      className='rdk-tabs__bar'
    >
      {list}
      {overflowing ? (
        <Menu.Trigger>
          <Menu.Button
            className='rdk-tabs__more'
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
      className={cx('rdk-tabs__panels', className)}
      {...props}
    />
  );
});

export const Tabs = { Root, List, Tab, Panel, Panels };
export type { TabsProps };
