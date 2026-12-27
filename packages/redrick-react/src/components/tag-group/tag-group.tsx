import {
  Label as RACLabel,
  Tag as RACTag,
  TagGroup as RACTagGroup,
  TagList as RACTagList,
  type LabelProps,
  type TagGroupProps,
  type TagListProps,
  type TagProps,
  type TagRenderProps,
} from 'react-aria-components';
import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './tag-group.css';
import { CONTROL_SIZES, type ControlSize } from '../../lib/types.ts';
import { CloseButton } from '../close-button/close-button.tsx';
import { Button } from '../button/button.tsx';
import { Popover } from '../popover/popover.tsx';
import '../popover/popover.css';

/** One row of tags is one size: the group sets it, an individual tag may override. */
const TagSizeContext = createContext<ControlSize | null>(null);

const Root = forwardRef<HTMLDivElement, TagGroupProps & { size?: ControlSize }>(function TagGroupRoot(
  { className, size, ...props },
  ref,
) {
  return (
    <TagSizeContext.Provider value={size ?? null}>
      <RACTagGroup
        ref={ref}
        data-rdk-part={markedName('rdk-tag-group')}
        className={cx('rdk-tag-group', className)}
        {...props}
      />
    </TagSizeContext.Provider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TagGroupLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-tag-group__label')}
      className={cx('rdk-tag-group__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const List = forwardRef<
  HTMLDivElement,
  TagListProps<object> & {
    /**
     * Show this many tags and fold the rest behind a `+N`. Counting is deliberate: a width-based fold has to
     * answer what happens while the window resizes, and a row that rearranges under the cursor is worse than
     * a row that folds at a predictable depth.
     */
    maxItems?: number;
    /** Accessible name for the counter. */
    overflowLabel?: string;
  }
>(function TagGroupList({ className, children, maxItems, overflowLabel = 'Show hidden tags', ...props }, _ref) {
  const nodes = typeof children === 'function' ? [] : children;
  const items = Children.toArray(nodes).filter(isValidElement) as Array<
    ReactElement<{ textValue?: string; children?: ReactNode }>
  >;
  const folded = typeof maxItems === 'number' && items.length > maxItems;
  const visible = folded ? items.slice(0, maxItems) : items;
  const hidden = folded ? items.slice(maxItems) : [];
  const size = useContext(TagSizeContext);

  // The counter sits *beside* the list, not inside it: React Aria's collection only keeps the tags it
  // collected, and a button among them is silently dropped.
  return (
    <div {...part('rdk-tag-group__row')}>
      <RACTagList
        data-rdk-part={markedName('rdk-tag-group__list')}
        className={(renderProps) =>
          cx('rdk-tag-group__list', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      >
        {visible}
      </RACTagList>
      {folded ? (
        <Popover.Trigger>
          {/* Not a tag: it is not part of the selection, it is a way to see the rest of it. It has to be a
              pressable React Aria button — a plain DOM button never receives the trigger's onPress. */}
          <Button
            emphasis='ghost'
            aria-label={overflowLabel}
            data-size={size ?? 'md'}
            {...part('rdk-tag-group__more')}
          >
            +{hidden.length}
          </Button>
          <Popover.Root placement='bottom start'>
            <Popover.Panel>
              <ul {...part('rdk-tag-group__hidden')}>
                {hidden.map((item, index) => (
                  <li key={index}>
                    {item.props.textValue ?? (typeof item.props.children === 'string' ? item.props.children : '')}
                  </li>
                ))}
              </ul>
            </Popover.Panel>
          </Popover.Root>
        </Popover.Trigger>
      ) : null}
    </div>
  );
});

export const TAG_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type TagTone = (typeof TAG_TONES)[number];
export const TAG_SHAPES = ['pill', 'rounded'] as const;
export type TagShape = (typeof TAG_SHAPES)[number];
export const TAG_SIZES = CONTROL_SIZES;

export interface RedrickTagProps extends Omit<TagProps, 'children'> {
  children?: ReactNode | ((renderProps: TagRenderProps) => ReactNode);
  tone?: TagTone;
  size?: ControlSize;
  /** `pill` reads as a status chip; `rounded` reads as a label that belongs to a field. */
  shape?: TagShape;
  /** Leading icon. Tags accept one glyph, never a second action. */
  icon?: ReactNode;
  /** A face instead of an icon: assignees and people, where the image carries the identity. */
  avatar?: ReactNode;
  /**
   * What a screen reader says on the remove button. Defaults to `Remove`; pass the product's word so the
   * announcement is not in a language the page is not written in.
   *
   * A function is the form a list of different values needs. One string repeated across five tags produces five
   * buttons with the same name, and a screen reader listing the buttons cannot tell "remove Idraulico" from
   * "remove Elettricista" — the label has to name what it removes.
   */
  removeLabel?: TagRemoveLabel;
}

/** The tag's own text, so a function label can name what it removes. */
export type TagRemoveLabel = string | ((textValue: string | undefined) => string);

const resolveRemoveLabel = (removeLabel: TagRemoveLabel | undefined, textValue: string | undefined): string => {
  if (typeof removeLabel === 'function') return removeLabel(textValue);
  return removeLabel ?? 'Remove';
};

const Tag = forwardRef<HTMLDivElement, RedrickTagProps>(function TagGroupTag(
  { className, children, tone = 'neutral', textValue, size, shape = 'pill', icon, avatar, removeLabel, ...props },
  ref,
) {
  const groupSize = useContext(TagSizeContext);
  const resolvedTextValue = textValue ?? (typeof children === 'string' ? children : undefined);
  return (
    <RACTag
      ref={ref}
      data-tone={tone}
      data-size={size ?? groupSize ?? 'md'}
      data-shape={shape}
      data-has-avatar={avatar ? 'true' : undefined}
      textValue={resolvedTextValue}
      data-rdk-part={markedName('rdk-tag')}
      data-rdk-focus='control'
      className={(renderProps) => cx('rdk-tag', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {(renderProps) => (
        <>
          {avatar ? (
            <span
              {...part('rdk-tag__avatar')}
              aria-hidden='true'
            >
              {avatar}
            </span>
          ) : null}
          {icon ? (
            <span
              {...part('rdk-tag__icon')}
              aria-hidden='true'
            >
              {icon}
            </span>
          ) : null}
          <span {...part('rdk-tag__label')}>{typeof children === 'function' ? children(renderProps) : children}</span>
          {renderProps.allowsRemoving ? (
            <CloseButton
              slot='remove'
              size='sm'
              // The package ships an English default; the product passes its own word — the label is read
              // aloud, and a screen reader announcing "Remove" inside an Italian table is a bug.
              label={resolveRemoveLabel(removeLabel, resolvedTextValue)}
              {...part('rdk-tag__remove')}
              data-rdk-focus='control'
            />
          ) : null}
        </>
      )}
    </RACTag>
  );
});

export const TagGroup = { Root, Label, List, Tag };
