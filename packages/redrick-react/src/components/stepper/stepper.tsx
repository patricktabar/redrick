import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './stepper.css';

export const STEPPER_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export const STEPPER_STATUS = ['complete', 'current', 'upcoming', 'error'] as const;
export const STEPPER_SIZES = ['sm', 'md'] as const;

export type StepperOrientation = (typeof STEPPER_ORIENTATIONS)[number];
export type StepStatus = (typeof STEPPER_STATUS)[number];
export type StepperSize = (typeof STEPPER_SIZES)[number];

/** `sm` is a marker with no room for anything inside it; `md` holds a number, a tick or an icon. */
const StepperSizeContext = createContext<StepperSize>('md');

export interface StepperProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  orientation?: StepperOrientation;
  /**
   * `md` (default) draws a marker with room for a number, a tick or an icon. `sm` draws a dot: no content, only fill and
   * border — for a progress ribbon where the labels are elsewhere, or for a row of four where the numbers would be 11px.
   */
  size?: StepperSize;
  /** What the list is called. "Progress" by default; a product with two of them needs to tell them apart. */
  label?: string;
  children?: ReactNode;
}

export interface StepProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children' | 'title'> {
  /**
   * The state of this step. Explicit, never derived from the index: deriving it makes "go back and fix step
   * one" impossible to express, because a completed step is behind the current one either way.
   */
  status: StepStatus;
  title: ReactNode;
  /** One line under the title — what happens here, or the error that stopped it. */
  description?: ReactNode;
  /** Turns the step into a link: only where the flow allows going back. */
  href?: string;
  /** The index the step shows, when the numbering is not 1..n (a skipped step, a repeated branch). */
  index?: number;
  /**
   * What sits inside the marker instead of the number: an icon, a short word, a state glyph. Ignored at `size='sm'`, where
   * the marker has no inside. `complete` and `error` keep their own glyph unless this is passed — the state has to win.
   */
  marker?: ReactNode;
}

/**
 * A wizard's sequence: where you are, what is done, what is left.
 *
 * The three states get three glyphs — a tick, a number, a muted number — because colour alone is not a state, and
 * a stepper read in greyscale still has to work.
 */
const StepperRoot = forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { className, orientation = 'horizontal', size = 'md', label = 'Progress', children, ...props },
  ref,
) {
  return (
    <ol
      ref={ref}
      aria-label={label}
      data-rdk-part={markedName('rdk-stepper')}
      className={cx('rdk-stepper', className)}
      data-orientation={orientation}
      data-size={size}
      {...props}
    >
      <StepperSizeContext.Provider value={size}>{children}</StepperSizeContext.Provider>
    </ol>
  );
});

const Step = forwardRef<HTMLLIElement, StepProps>(function Step(
  { className, status, title, description, href, index, marker, ...props },
  ref,
) {
  const size = useContext(StepperSizeContext);
  const glyph = marker ?? (status === 'complete' ? '✓' : status === 'error' ? '!' : index);

  const content = (
    <>
      <span
        {...part('rdk-stepper__marker')}
        aria-hidden='true'
      >
        {/* A dot has no inside: at `sm` the state is the fill, and a glyph in an 8px circle is a smudge. */}
        {size === 'sm' ? null : glyph}
      </span>
      <span {...part('rdk-stepper__body')}>
        <span {...part('rdk-stepper__title')}>{title}</span>
        {description ? <span {...part('rdk-stepper__description')}>{description}</span> : null}
      </span>
    </>
  );

  return (
    <li
      ref={ref}
      data-rdk-part={markedName('rdk-stepper__step')}
      className={cx('rdk-stepper__step', className)}
      data-status={status}
      aria-current={status === 'current' ? 'step' : undefined}
      {...props}
    >
      {href && status !== 'upcoming' ? (
        <a
          {...part('rdk-stepper__link')}
          data-rdk-focus='control'
          href={href}
        >
          {content}
        </a>
      ) : (
        <span {...part('rdk-stepper__face')}>{content}</span>
      )}
    </li>
  );
});

type StepperComponent = typeof StepperRoot & { Step: typeof Step };

/**
 * The live region is not in this component on purpose: the caller knows when a step changes, and a stepper that
 * guesses would announce on every re-render. `announceStep` builds the sentence a screen reader needs.
 */
export function announceStep(current: number, total: number, title: string): string {
  return `Step ${current} of ${total}: ${title}`;
}

StepperRoot.displayName = 'Stepper';
Step.displayName = 'Stepper.Step';

export const Stepper = Object.assign(StepperRoot, { Step }) as StepperComponent;
