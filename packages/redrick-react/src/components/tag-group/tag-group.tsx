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
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './tag-group.css';
import { IconX } from '../../lib/icons.tsx';

const Root = forwardRef<HTMLDivElement, TagGroupProps>(function TagGroupRoot({ className, ...props }, ref) {
  return (
    <RACTagGroup
      ref={ref}
      className={cx('rdk-tag-group', className)}
      {...props}
    />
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
}

const Tag = forwardRef<HTMLDivElement, RedrickTagProps>(function TagGroupTag(
  { className, children, tone = 'neutral', textValue, ...props },
  ref,
) {
  return (
    <RACTag
      ref={ref}
      data-tone={tone}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={(renderProps) => cx('rdk-tag', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {(renderProps) => (
        <>
          <span className='rdk-tag__label'>{typeof children === 'function' ? children(renderProps) : children}</span>
          {renderProps.allowsRemoving ? (
            <RACButton
              slot='remove'
              className='rdk-tag__remove'
              aria-label='Remove'
            >
<IconX />
            </RACButton>
          ) : null}
        </>
      )}
    </RACTag>
  );
});

export const TagGroup = { Root, Label, List, Tag };
