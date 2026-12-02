import { Heading as RACHeading } from 'react-aria-components';
import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './typography.css';

export type TextRole =
  | 'display-lg'
  | 'display-md'
  | 'display-sm'
  | 'headline-lg'
  | 'headline-md'
  | 'headline-sm'
  | 'title-lg'
  | 'title-md'
  | 'title-sm'
  | 'body-lg'
  | 'body-md'
  | 'body-sm'
  | 'label-lg'
  | 'label-md'
  | 'label-sm'
  | 'code';

export type TextTone = 'default' | 'muted' | 'subtle' | 'accent' | 'success' | 'warning' | 'danger' | 'inverse';
/** Which of the three orchestrated families to use: sans for UI, serif for prose, mono for identifiers. */
export type TextFamily = 'sans' | 'serif' | 'mono';

/** Material 3 heading levels map to roles; `size` overrides the visual size only. */
const LEVEL_ROLE: Record<number, TextRole> = {
  1: 'headline-lg',
  2: 'headline-md',
  3: 'headline-sm',
  4: 'title-lg',
  5: 'title-md',
  6: 'title-sm',
};

export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'color'> {
  /** Document outline level (required for a11y); never skip levels. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual role, decoupled from level. */
  size?: TextRole;
  tone?: TextTone;
  children?: ReactNode;
}

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, size, tone = 'default', className, children, ...props },
  ref,
) {
  const role = size ?? LEVEL_ROLE[level];
  return (
    <RACHeading
      ref={ref}
      level={level}
      data-role={role}
      data-tone={tone}
      className={cx('rdk-text', 'rdk-heading', `rdk-heading--${level}`, className)}
      style={{ textWrap: 'balance' } as React.CSSProperties}
      {...props}
    >
      {children}
    </RACHeading>
  );
});

export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  as?: Extract<ElementType, 'span' | 'p' | 'div' | 'label' | 'strong' | 'em' | 'small' | 'code'>;
  /** Visual role from the Material 3 scale. */
  size?: TextRole;
  tone?: TextTone;
  /** Defaults to sans except for the `code` role, which is always mono. */
  family?: TextFamily;
  numeric?: boolean;
  children?: ReactNode;
}

export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as: Tag = 'span', size = 'body-md', tone = 'default', family, numeric, className, children, ...props },
  ref,
) {
  return (
    <Tag
      ref={ref as never}
      data-role={size}
      data-tone={tone}
      data-family={family}
      data-numeric={numeric ? '' : undefined}
      className={cx('rdk-text', className)}
      {...props}
    >
      {children}
    </Tag>
  );
});


export interface BlockquoteProps extends HTMLAttributes<HTMLQuoteElement> {
  /** `rule` is the house default: a quiet rule, not a decorative quotation mark. */
  variant?: 'rule' | 'quiet' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  /** Who said it. Rendered in a footer, small and muted, because attribution is not the quote. */
  citation?: ReactNode;
}

/**
 * Quoted text. It is type, so it lives here rather than in a family of its own: the variants are a rule,
 * a quieter voice, and a mark — three ways of saying "this is not the author talking".
 */
export const Blockquote = forwardRef<HTMLQuoteElement, BlockquoteProps>(function Blockquote(
  { className, variant = 'rule', size = 'md', citation, children, ...props },
  ref,
) {
  return (
    <blockquote
      ref={ref}
      data-variant={variant}
      data-size={size}
      className={cx('rdk-blockquote', className)}
      {...props}
    >
      <div className='rdk-blockquote__body'>{children}</div>
      {citation ? (
        <footer className='rdk-blockquote__citation'>
          <span aria-hidden='true'>— </span>
          {citation}
        </footer>
      ) : null}
    </blockquote>
  );
});
