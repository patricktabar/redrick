import { Heading as RACHeading } from 'react-aria-components';
import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './typography.css';

export const TEXT_ROLES = [
  'display-lg',
  'display-md',
  'display-sm',
  'headline-lg',
  'headline-md',
  'headline-sm',
  'title-lg',
  'title-md',
  'title-sm',
  'body-lg',
  'body-md',
  'body-sm',
  'label-lg',
  'label-md',
  'label-sm',
  'overline',
  'code',
] as const;
export type TextRole = (typeof TEXT_ROLES)[number];

export const TEXT_TONES = ['default', 'muted', 'support', 'subtle', 'accent', 'success', 'warning', 'danger', 'inverse'] as const;
export type TextTone = (typeof TEXT_TONES)[number];
/** Which of the three orchestrated families to use: sans for UI, serif for prose, mono for identifiers. */
export const TEXT_FAMILIES = ['sans', 'serif', 'mono'] as const;
export type TextFamily = (typeof TEXT_FAMILIES)[number];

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
      data-rdk-part={markedName('rdk-text')}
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
      data-rdk-part={markedName('rdk-text')}
      className={cx('rdk-text', className)}
      {...props}
    >
      {children}
    </Tag>
  );
});

export const BLOCKQUOTE_VARIANTS = ['rule', 'quiet', 'mark'] as const;
export const BLOCKQUOTE_SIZES = ['sm', 'md', 'lg'] as const;

export interface BlockquoteProps extends HTMLAttributes<HTMLQuoteElement> {
  /** `rule` is the house default: a quiet rule, not a decorative quotation mark. */
  variant?: (typeof BLOCKQUOTE_VARIANTS)[number];
  size?: (typeof BLOCKQUOTE_SIZES)[number];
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
      data-rdk-part={markedName('rdk-blockquote')}
      className={cx('rdk-blockquote', className)}
      {...props}
    >
      <div {...part('rdk-blockquote__body')}>{children}</div>
      {citation ? (
        <footer {...part('rdk-blockquote__citation')}>
          <span aria-hidden='true'>— </span>
          {citation}
        </footer>
      ) : null}
    </blockquote>
  );
});

export const MARK_TONES = ['neutral', 'accent', 'success', 'warning', 'danger'] as const;

export interface MarkProps extends HTMLAttributes<HTMLElement> {
  /** The tint around the text. `accent` is the default: a mark marks relevance, not an emotion. */
  tone?: (typeof MARK_TONES)[number];
}

/**
 * `<mark>` for text the reader should find again. It is inline type, so it belongs here: the element
 * carries the meaning and the tone only tints it.
 */
export const Mark = forwardRef<HTMLElement, MarkProps>(function Mark({ className, tone = 'accent', ...props }, ref) {
  return (
    <mark
      ref={ref}
      data-tone={tone}
      data-rdk-part={markedName('rdk-mark')}
      className={cx('rdk-mark', className)}
      {...props}
    />
  );
});

export interface HighlightProps extends HTMLAttributes<HTMLElement> {
  /** The whole string. */
  text: string;
  /** What to find: a string is taken literally, a RegExp is used as given. */
  query?: string | RegExp;
  /** Case-insensitive by default; a string query is matched literally, not as a pattern. */
  ignoreCase?: boolean;
}

/**
 * The same `<mark>`, filled in: wraps every match of `query` inside `text`. A search result does not
 * decide what to emphasise, the query does — which is why this is a component and not a `dangerouslySetInnerHTML`.
 */
export const Highlight = forwardRef<HTMLElement, HighlightProps>(function Highlight(
  { className, text, query, ignoreCase = true, ...props },
  ref,
) {
  const parts = splitByQuery(text, query, ignoreCase);
  return (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      data-rdk-part={markedName('rdk-highlight')}
      className={cx('rdk-highlight', className)}
      {...props}
    >
      {parts.map((part, index) => (part.match ? <Mark key={index}>{part.value}</Mark> : part.value))}
    </span>
  );
});

interface HighlightPart {
  value: string;
  match: boolean;
}

function splitByQuery(text: string, query: string | RegExp | undefined, ignoreCase: boolean): HighlightPart[] {
  if (!query) return [{ value: text, match: false }];
  // A string is a literal, not a pattern: typing `(` into a search box must not throw.
  const pattern =
    query instanceof RegExp ? query : new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), ignoreCase ? 'gi' : 'g');
  const parts: HighlightPart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > cursor) parts.push({ value: text.slice(cursor, start), match: false });
    parts.push({ value: match[0], match: true });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) parts.push({ value: text.slice(cursor), match: false });
  return parts;
}

export interface FootnoteProps extends Omit<HTMLAttributes<HTMLElement>, 'id'> {
  /** The note this marker points at. Must match an entry in `FootnoteList`. */
  id: string;
  /** What the reader sees. Defaults to a marker glyph, numbered by the list. */
  children?: ReactNode;
}

/**
 * The reference, not the note. A superscript link is the only honest shape: it works without JS, it
 * survives a copy-paste into an email, and a screen reader announces a tilde-and-a-link rather than
 * an unexplained "1".
 */
export const Footnote = forwardRef<HTMLElement, FootnoteProps>(function FootnoteMarker(
  { className, id, children, ...props },
  ref,
) {
  return (
    <sup
      ref={ref as React.Ref<HTMLElement>}
      id={`fnref-${id}`}
      data-rdk-part={markedName('rdk-footnote')}
      className={cx('rdk-footnote', className)}
      {...props}
    >
      <a href={`#fn-${id}`}>{children ?? id}</a>
    </sup>
  );
});

export interface FootnoteItem {
  id: string;
  content: ReactNode;
}

export interface FootnoteListProps extends HTMLAttributes<HTMLOListElement> {
  items: FootnoteItem[];
  /** Accessible name for the list; "Footnotes" by default. */
  label?: string;
}

/** The notes themselves, with a link back to where each one was referenced. */
export const FootnoteList = forwardRef<HTMLOListElement, FootnoteListProps>(function FootnoteList(
  { className, items, label = 'Footnotes', ...props },
  ref,
) {
  if (!items.length) return null;
  return (
    <ol
      ref={ref}
      aria-label={label}
      data-rdk-part={markedName('rdk-footnote-list')}
      className={cx('rdk-footnote-list', className)}
      {...props}
    >
      {items.map((item) => (
        <li
          key={item.id}
          id={`fn-${item.id}`}
          {...part('rdk-footnote-list__item')}
        >
          <span {...part('rdk-footnote-list__index')}>{item.id}</span>
          <span {...part('rdk-footnote-list__content')}>{item.content}</span>
          <a
            href={`#fnref-${item.id}`}
            {...part('rdk-footnote-list__back')}
            aria-label={`Back to reference ${item.id}`}
          >
            ↩
          </a>
        </li>
      ))}
    </ol>
  );
});
