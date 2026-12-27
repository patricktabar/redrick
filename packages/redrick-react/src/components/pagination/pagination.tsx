import { forwardRef, useState, type HTMLAttributes, type Key, type ReactNode, type Ref } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronLeft, IconChevronRight } from '../../lib/icons.tsx';
import { Button } from '../button/button.tsx';
import { Link } from '../link/link.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { Select } from '../select/select.tsx';
import './pagination.css';

export type PaginationSize = 'sm' | 'md';

/** The generated sequence: every page number, plus one marker per gap. */
export type PaginationEntry = number | 'gap-start' | 'gap-end';

export interface PaginationLabels {
  /** Prefix of the previous button's accessible name; the target page is appended. */
  previous: string;
  next: string;
  /** The goto field's label. */
  goTo: string;
  /** The page-size selector's label. */
  pageSize: string;
  /** The navigation landmark's own name. */
  navigation: string;
  /** The summary the compact form shows instead of numbers. */
  pageOf: (page: number, pageCount: number) => string;
  /** The range line. `from`/`to` are 1-based row numbers. */
  range: (from: number, to: number, total: number) => string;
}

interface PaginationSharedProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'children'> {
  /** Rows per page. Needed for the range line and the size selector. */
  pageSize?: number;
  /** Uncontrolled starting page size. Defaults to 10. */
  defaultPageSize?: number;
  /** Sizes offered by the selector. The selector only renders when `onPageSizeChange` is passed. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  size?: PaginationSize;
  labels?: Partial<PaginationLabels>;
  className?: string;
}

export interface PaginationPagedProps extends PaginationSharedProps {
  mode?: 'paged';
  /** Controlled current page, 1-based. Omit for `defaultPage` behaviour. */
  page?: number;
  /** Uncontrolled starting page. Defaults to 1. */
  defaultPage?: number;
  /** Total number of pages. A 0 is read as 1, because a list with no pages still shows page 1. */
  pageCount: number;
  onPageChange?: (page: number) => void;
  /**
   * How many numbers sit on each side of the current one. `1` is the default: 8 9 10.
   * When the whole set fits, every page is shown and this changes nothing.
   */
  siblingCount?: number;
  /** Total rows. With it, the range line ("Showing 21–40 of 312") is stated once, beside the control. */
  total?: number;
  /** Render numbers as anchors when the caller can build the URL for a page. */
  hrefForPage?: (page: number) => string;
  /** Below a breakpoint a phone keeps two arrows and "Page 4 of 16", not seven targets. */
  compact?: boolean;
  /** Hide the goto field. It is on by default: the complete form. */
  showGoto?: boolean;
  hasNext?: never;
  hasPrev?: never;
  onNext?: never;
  onPrev?: never;
}

export interface PaginationKeysetProps extends PaginationSharedProps {
  mode: 'keyset';
  /** Whether the core returned a next cursor. */
  hasNext: boolean;
  hasPrev: boolean;
  onNext: () => void;
  onPrev: () => void;
  pageCount?: never;
  page?: never;
  defaultPage?: never;
  onPageChange?: never;
  siblingCount?: never;
  total?: never;
  hrefForPage?: never;
  compact?: never;
  showGoto?: never;
}

/** `Pagination.Root` props, discriminated by `mode`; the keyset arm takes no `pageCount`. */
export type PaginationProps = PaginationPagedProps | PaginationKeysetProps;

const DEFAULT_LABELS: PaginationLabels = {
  previous: 'Previous page',
  next: 'Next page',
  goTo: 'Go to page',
  pageSize: 'Rows per page',
  navigation: 'Pagination',
  pageOf: (page, pageCount) => `Page ${page} of ${pageCount}`,
  range: (from, to, total) => `Showing ${from}–${to} of ${total}`,
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * The numbers to draw, with one marker where a gap is.
 *
 * A gap is a gap: two adjacent numbers are never separated by an ellipsis (`…` between 7 and 8
 * would stand for no page at all). The window is `2 × siblingCount + 1` numbers wide and slides
 * with the current page, stopping one number inside each end so first and last are always shown.
 * When the whole set is at most `2 × siblingCount + 5` wide it is drawn in full — an ellipsis that
 * replaces a single number is a lie that costs a click.
 */
export function paginationRange(page: number, pageCount: number, siblingCount = 1): PaginationEntry[] {
  const count = Math.max(1, Math.floor(pageCount));
  const current = clamp(Math.floor(page), 1, count);
  const siblings = Math.max(0, Math.floor(siblingCount));

  if (count <= siblings * 2 + 5) {
    return Array.from({ length: count }, (_, index) => index + 1);
  }

  const windowSize = siblings * 2 + 1;
  const start = clamp(current - siblings, 1, count - windowSize + 1);
  const end = start + windowSize - 1;

  const entries: PaginationEntry[] = [1];
  if (start > 2) entries.push('gap-start');
  for (let number = Math.max(start, 2); number <= Math.min(end, count - 1); number++) {
    entries.push(number);
  }
  if (end < count - 1) entries.push('gap-end');
  entries.push(count);
  return entries;
}

/** A gap, not a button: `aria-hidden` and outside the tab order. */
const Ellipsis = forwardRef<HTMLSpanElement, { className?: string }>(function PaginationEllipsis({ className }, ref) {
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-pagination__ellipsis')}
      className={cx('rdk-pagination__ellipsis', className)}
      aria-hidden='true'
      tabIndex={-1}
    >
      …
    </span>
  );
});

export interface PaginationItemProps {
  page: number;
  isCurrent?: boolean;
  href?: string;
  onSelect?: (page: number) => void;
  size?: PaginationSize;
  className?: string;
  children?: ReactNode;
}

const Item = forwardRef<HTMLElement, PaginationItemProps>(function PaginationItem(
  { page, isCurrent = false, href, onSelect, size = 'md', className, children },
  ref,
) {
  const label = children ?? page;
  const shared = {
    'aria-current': isCurrent ? ('page' as const) : undefined,
    'aria-label': `Page ${page}`,
    'data-current': isCurrent ? '' : undefined,
    'data-rdk-part': markedName('rdk-pagination__item'),
    className: cx('rdk-pagination__item', className),
  };
  if (href) {
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        {...shared}
        href={href}
        emphasis='ghost'
        size={size === 'sm' ? 'sm' : 'md'}
      >
        {label}
      </Link>
    );
  }
  return (
    <Button
      ref={ref as Ref<HTMLButtonElement>}
      {...shared}
      type='button'
      emphasis='ghost'
      tone='neutral'
      size={size}
      onPress={() => onSelect?.(page)}
    >
      {label}
    </Button>
  );
});

export interface PaginationStepProps {
  /** Accessible name. It carries the target page: "Previous page, 3". */
  label: string;
  isDisabled?: boolean;
  href?: string;
  onSelect?: () => void;
  size?: PaginationSize;
  className?: string;
}

const Previous = forwardRef<HTMLElement, PaginationStepProps>(function PaginationPrevious(
  { label, isDisabled, href, onSelect, size = 'md', className },
  ref,
) {
  const shared = {
    'aria-label': label,
    'data-direction': 'previous',
    'data-rdk-part': markedName('rdk-pagination__step'),
    className: cx('rdk-pagination__step', className),
  };
  const content = (
    <IconChevronLeft
      size={size}
      {...part('rdk-pagination__icon')}
    />
  );
  if (href && !isDisabled) {
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        {...shared}
        href={href}
        emphasis='ghost'
        size={size === 'sm' ? 'sm' : 'md'}
      >
        {content}
      </Link>
    );
  }
  return (
    <Button
      ref={ref as Ref<HTMLButtonElement>}
      {...shared}
      type='button'
      emphasis='ghost'
      tone='neutral'
      size={size}
      isDisabled={isDisabled}
      onPress={onSelect}
    >
      {content}
    </Button>
  );
});

const Next = forwardRef<HTMLElement, PaginationStepProps>(function PaginationNext(
  { label, isDisabled, href, onSelect, size = 'md', className },
  ref,
) {
  const shared = {
    'aria-label': label,
    'data-direction': 'next',
    'data-rdk-part': markedName('rdk-pagination__step'),
    className: cx('rdk-pagination__step', className),
  };
  const content = (
    <IconChevronRight
      size={size}
      {...part('rdk-pagination__icon')}
    />
  );
  if (href && !isDisabled) {
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        {...shared}
        href={href}
        emphasis='ghost'
        size={size === 'sm' ? 'sm' : 'md'}
      >
        {content}
      </Link>
    );
  }
  return (
    <Button
      ref={ref as Ref<HTMLButtonElement>}
      {...shared}
      type='button'
      emphasis='ghost'
      tone='neutral'
      size={size}
      isDisabled={isDisabled}
      onPress={onSelect}
    >
      {content}
    </Button>
  );
});

const Root = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    mode = 'paged',
    page,
    defaultPage = 1,
    pageCount,
    onPageChange,
    siblingCount = 1,
    pageSize,
    defaultPageSize = 10,
    pageSizeOptions = [10, 20, 50],
    onPageSizeChange,
    total,
    hrefForPage,
    compact = false,
    showGoto = true,
    size = 'md',
    labels,
    className,
    hasNext,
    hasPrev,
    onNext,
    onPrev,
    ...props
  },
  ref,
) {
  const isKeyset = mode === 'keyset';
  const count = isKeyset ? 1 : Math.max(1, Math.floor(pageCount ?? 1) || 1);
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [gotoEpoch, setGotoEpoch] = useState(0);

  const controlledPage = page !== undefined;
  const current = clamp(Math.floor(controlledPage ? (page as number) : internalPage), 1, count);
  const resolvedSize = Math.max(1, pageSize ?? internalPageSize);
  const copy: PaginationLabels = { ...DEFAULT_LABELS, ...labels };

  const goTo = (next: number) => {
    const target = clamp(Math.floor(next), 1, count);
    if (!controlledPage) setInternalPage(target);
    if (target !== current) onPageChange?.(target);
  };

  const hrefFor = (target: number) => (hrefForPage ? hrefForPage(target) : undefined);

  const changePageSize = (next: number) => {
    if (!Number.isFinite(next) || next < 1) return;
    if (pageSize === undefined) setInternalPageSize(next);
    onPageSizeChange?.(next);
    // A bigger page swallows the rows the old page was pointing at, so the one place the reader
    // can be certain to look is the start.
    if (current !== 1) {
      if (!controlledPage) setInternalPage(1);
      onPageChange?.(1);
    }
  };

  const commitGoto = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    goTo(Math.round(raw));
    // The field is uncontrolled so a half-typed number is never rewritten under the caret; remounting
    // it on commit is what puts the clamped page back on screen.
    setGotoEpoch((epoch) => epoch + 1);
  };

  const entries = compact ? [] : paginationRange(current, count, siblingCount);
  const showRange = typeof total === 'number' && total > 0;
  const from = showRange ? (current - 1) * resolvedSize + 1 : 0;
  const to = showRange ? Math.min(current * resolvedSize, total as number) : 0;

  const sizeSelector = onPageSizeChange ? (
    <Select.Root
      aria-label={copy.pageSize}
      {...part('rdk-pagination__size')}
      selectedKey={String(resolvedSize)}
      onSelectionChange={(key: Key | Set<Key> | null) => {
        if (key === null || key instanceof Set) return;
        changePageSize(Number(key));
      }}
      size={size}
    >
      <Select.Label {...part('rdk-pagination__tool-label')}>{copy.pageSize}</Select.Label>
      <Select.Trigger {...part('rdk-pagination__select')}>
        <Select.Value />
      </Select.Trigger>
      <Select.Popover>
        <Select.List>
          {pageSizeOptions.map((option) => (
            <Select.Item
              key={option}
              id={String(option)}
            >
              {option}
            </Select.Item>
          ))}
        </Select.List>
      </Select.Popover>
    </Select.Root>
  ) : null;

  return (
    <nav
      ref={ref}
      {...props}
      aria-label={props['aria-label'] ?? copy.navigation}
      data-rdk-part={markedName('rdk-pagination')}
      className={cx('rdk-pagination', className)}
      data-size={size}
    >
      {!isKeyset && compact ? <span {...part('rdk-pagination__summary')}>{copy.pageOf(current, count)}</span> : null}

      <ol {...part('rdk-pagination__pages')}>
        {isKeyset ? (
          <>
            <li>
              <Previous
                label={copy.previous}
                isDisabled={!hasPrev}
                size={size}
                onSelect={onPrev}
              />
            </li>
            <li>
              <Next
                label={copy.next}
                isDisabled={!hasNext}
                size={size}
                onSelect={onNext}
              />
            </li>
          </>
        ) : (
          <>
            {count > 1 ? (
              <li>
                <Previous
                  label={current > 1 ? `${copy.previous}, ${current - 1}` : copy.previous}
                  isDisabled={current <= 1}
                  href={hrefFor(current - 1)}
                  size={size}
                  onSelect={() => goTo(current - 1)}
                />
              </li>
            ) : null}

            {count > 1 && !compact
              ? entries.map((entry) =>
                  typeof entry === 'number' ? (
                    <li key={entry}>
                      <Item
                        page={entry}
                        isCurrent={entry === current}
                        href={hrefFor(entry)}
                        size={size}
                        onSelect={goTo}
                      />
                    </li>
                  ) : (
                    <li key={entry}>
                      <Ellipsis />
                    </li>
                  ),
                )
              : null}

            {count === 1 ? (
              <li>
                <Item
                  page={1}
                  isCurrent
                  href={hrefFor(1)}
                  size={size}
                  onSelect={goTo}
                />
              </li>
            ) : null}

            {count > 1 ? (
              <li>
                <Next
                  label={current < count ? `${copy.next}, ${current + 1}` : copy.next}
                  isDisabled={current >= count}
                  href={hrefFor(current + 1)}
                  size={size}
                  onSelect={() => goTo(current + 1)}
                />
              </li>
            ) : null}
          </>
        )}
      </ol>

      {(isKeyset ? onPageSizeChange : count > 1) ? (
        <div {...part('rdk-pagination__tools')}>
          {!isKeyset && showRange ? (
            <p
              {...part('rdk-pagination__range')}
              aria-live='polite'
            >
              {copy.range(from, to, total as number)}
            </p>
          ) : null}

          {sizeSelector}

          {!isKeyset && showGoto ? (
            <div
              key={`${current}-${gotoEpoch}`}
              {...part('rdk-pagination__go')}
              onKeyDownCapture={(event) => {
                if (event.key !== 'Enter') return;
                if (!(event.target instanceof HTMLInputElement)) return;
                event.preventDefault();
                commitGoto(Number.parseFloat(event.target.value));
              }}
              onBlurCapture={(event) => {
                if (!(event.target instanceof HTMLInputElement)) return;
                commitGoto(Number.parseFloat(event.target.value));
              }}
            >
              <NumberField.Root
                defaultValue={current}
                minValue={1}
                maxValue={count}
                size={size}
              >
                <NumberField.Label {...part('rdk-pagination__tool-label')}>{copy.goTo}</NumberField.Label>
                <NumberField.Group>
                  <NumberField.Input
                    {...part('rdk-pagination__goto')}
                    placeholder={String(current)}
                  />
                </NumberField.Group>
              </NumberField.Root>
            </div>
          ) : null}
        </div>
      ) : null}
    </nav>
  );
});

export const Pagination = { Root, Item, Prev: Previous, Next, Ellipsis };
