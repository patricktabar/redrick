import {
  Tab as RACTab,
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
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './tabs.css';

const Root = forwardRef<HTMLDivElement, TabsProps>(function TabsRoot({ className, ...props }, ref) {
  return (
    <RACTabs
      ref={ref}
      className={(renderProps) => cx('rdk-tabs', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, TabListProps<object>>(function TabsList({ className, ...props }, ref) {
  return (
    <RACTabList
      ref={ref}
      className={(renderProps) =>
        cx('rdk-tabs__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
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
