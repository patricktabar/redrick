import {
  Button as RACButton,
  Disclosure as RACDisclosure,
  DisclosureGroup as RACDisclosureGroup,
  DisclosurePanel as RACDisclosurePanel,
  Heading as RACHeading,
  type ButtonProps,
  type DisclosureGroupProps,
  type DisclosurePanelProps,
  type DisclosureProps,
  type HeadingProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './disclosure.css';

const Root = forwardRef<HTMLDivElement, DisclosureProps>(function DisclosureRoot({ className, ...props }, ref) {
  return (
    <RACDisclosure
      ref={ref}
      className={(renderProps) =>
        cx('rdk-disclosure', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, DisclosureGroupProps>(function DisclosureGroupRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACDisclosureGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-disclosure-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function DisclosureHeading(
  { className, level = 3, ...props },
  ref,
) {
  return (
    <RACHeading
      ref={ref}
      level={level}
      className={cx('rdk-disclosure__heading', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function DisclosureTrigger({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      slot='trigger'
      className={(renderProps) =>
        cx('rdk-disclosure__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Panel = forwardRef<HTMLDivElement, DisclosurePanelProps>(function DisclosurePanelRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACDisclosurePanel
      ref={ref}
      className={(renderProps) =>
        cx('rdk-disclosure__panel', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const Disclosure = { Root, Group, Heading, Trigger, Panel };
