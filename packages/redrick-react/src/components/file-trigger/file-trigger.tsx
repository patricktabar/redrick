import {
  DropZone as RACDropZone,
  FileTrigger as RACFileTrigger,
  Text as RACText,
  type DropZoneProps,
  type FileTriggerProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './file-trigger.css';

export interface RedrickFileTriggerProps extends Omit<FileTriggerProps, 'children'> {
  children?: ReactNode;
  className?: string;
}

/** Opens the OS file picker. Render any button or link inside; it becomes the trigger. */
export const FileTrigger = forwardRef<never, RedrickFileTriggerProps>(function FileTrigger(
  { className, children, ...props },
  ref,
) {
  return (
    <RACFileTrigger {...props}>
      <span
        ref={ref as never}
        className={cx('rdk-file-trigger', className)}
      >
        {children}
      </span>
    </RACFileTrigger>
  );
});

const DropZoneRoot = forwardRef<HTMLDivElement, DropZoneProps>(function DropZone({ className, ...props }, ref) {
  return (
    <RACDropZone
      ref={ref}
      className={(renderProps) =>
        cx('rdk-dropzone', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const DropZoneLabel = forwardRef<HTMLElement, TextProps>(function DropZoneLabel({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='label'
      className={cx('rdk-dropzone__label', className)}
      {...props}
    />
  );
});

export const DropZone = { Root: DropZoneRoot, Label: DropZoneLabel };
