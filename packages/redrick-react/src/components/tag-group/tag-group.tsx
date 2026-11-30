import {
  Button as RACButton,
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
import { createContext, forwardRef, useContext, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './tag-group.css';
import type { ControlSize } from '../../lib/types.ts';
import { CloseButton } from '../close-button/close-button.tsx';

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
      className={cx('rdk-tag-group__label', className)}
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, TagListProps<object>>(function TagGroupList({ className, ...props }, ref) {
  return (
    <RACTagList
      ref={ref}
      className={(renderProps) =>
        cx('rdk-tag-group__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export interface RedrickTagProps extends Omit<TagProps, 'children'> {
  children?: ReactNode | ((renderProps: TagRenderProps) => ReactNode);
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  size?: ControlSize;
  /** `pill` reads as a status chip; `rounded` reads as a label that belongs to a field. */
  shape?: 'pill' | 'rounded';
  /** Leading icon. Tags accept one glyph, never a second action. */
  icon?: ReactNode;
}

const Tag = forwardRef<HTMLDivElement, RedrickTagProps>(function TagGroupTag(
  { className, children, tone = 'neutral', textValue, size, shape = 'pill', icon, ...props },
  ref,
) {
  const groupSize = useContext(TagSizeContext);
  return (
    <RACTag
      ref={ref}
      data-tone={tone}
      data-size={size ?? groupSize ?? 'md'}
      data-shape={shape}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={(renderProps) => cx('rdk-tag', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {(renderProps) => (
        <>
          {icon ? (
            <span
              className='rdk-tag__icon'
              aria-hidden='true'
            >
              {icon}
            </span>
          ) : null}
          <span className='rdk-tag__label'>{typeof children === 'function' ? children(renderProps) : children}</span>
          {renderProps.allowsRemoving ? (
            <CloseButton
              slot='remove'
              size='sm'
              label='Remove'
              className='rdk-tag__remove'
            />
          ) : null}
        </>
      )}
    </RACTag>
  );
});

export const TagGroup = { Root, Label, List, Tag };
