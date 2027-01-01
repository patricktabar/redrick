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
import { createContext, forwardRef, useContext, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronDown } from '../../lib/icons.tsx';
import './disclosure.css';

const Root = forwardRef<HTMLDivElement, DisclosureProps>(function DisclosureRoot({ className, ...props }, ref) {
  return (
    <RACDisclosure
      ref={ref}
      data-rdk-part={markedName('rdk-disclosure')}
      className={(renderProps) =>
        cx('rdk-disclosure', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/**
 * A set of disclosures where opening one closes the other. Single-open is the system default, not an
 * accident of React Aria's: an accordion that grows as you read it pushes the answer off the screen.
 */
/**
 * A row can be airy or tight, and its header can sit on the page or on a quiet grey surface. Both are
 * group-level decisions: an accordion mixes neither inside itself.
 */
export type DisclosureDensity = 'standard' | 'condensed';
export type DisclosureVariant = 'plain' | 'filled';

/** The trigger needs to know the surface to decide whether it carries the shared sheen. */
const VariantContext = createContext<DisclosureVariant>('plain');

const Group = forwardRef<
  HTMLDivElement,
  DisclosureGroupProps & {
    density?: DisclosureDensity;
    variant?: DisclosureVariant;
  }
>(function DisclosureGroupRoot(
  { className, allowsMultipleExpanded = false, density = 'standard', variant = 'plain', ...props },
  ref,
) {
  return (
    <VariantContext.Provider value={variant}>
      <RACDisclosureGroup
        ref={ref}
        data-multiple={allowsMultipleExpanded ? 'true' : 'false'}
        data-density={density}
        data-variant={variant}
        allowsMultipleExpanded={allowsMultipleExpanded}
        data-rdk-part={markedName('rdk-disclosure-group')}
        className={(renderProps) =>
          cx('rdk-disclosure-group', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      />
    </VariantContext.Provider>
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
      data-rdk-part={markedName('rdk-disclosure__heading')}
      className={cx('rdk-disclosure__heading', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function DisclosureTrigger(
  { className, children, ...props },
  ref,
) {
  const variant = useContext(VariantContext);
  return (
    <RACButton
      ref={ref}
      slot='trigger'
      /* A filled header takes the same sheen as every other filled surface in the system. */
      data-rdk-sheen={variant === 'filled' ? 'true' : undefined}
      data-rdk-part={markedName('rdk-disclosure__trigger')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-disclosure__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {typeof children === 'function' ? children(renderProps) : children}
          {/* The same chevron the menus use, at the same size: a drawn triangle is not a second icon set. */}
          <IconChevronDown {...part('rdk-disclosure__chevron')} />
        </>
      )}
    </RACButton>
  );
});

/**
 * Header actions sit beside the trigger, never inside it: a button in the slot keeps its own
 * press and keyboard behaviour and cannot expand or collapse the section.
 */
const Actions = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function DisclosureActions(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-disclosure__actions', className)}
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
      data-rdk-part={markedName('rdk-disclosure__panel')}
      className={(renderProps) =>
        cx('rdk-disclosure__panel', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const Disclosure = { Root, Group, Heading, Trigger, Actions, Panel };
