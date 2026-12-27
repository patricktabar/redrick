import {
  DropZone as RACDropZone,
  FileTrigger as RACFileTrigger,
  Text as RACText,
  type DropZoneProps,
  type FileTriggerProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
        data-rdk-part={markedName('rdk-file-trigger')}
        className={cx('rdk-file-trigger', className)}
      >
        {children}
      </span>
    </RACFileTrigger>
  );
});

export interface RedrickFileInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'size'
> {
  /**
   * The area is the label and the hidden input is the field, so one of them has to name it: a file input with no
   * accessible name is a blank box a screen reader announces as "button".
   */
  label: string;
  /** Files, when they change. The input still submits natively when it sits in a form. */
  onFiles?: (files: FileList) => void;
  /** What the drawn area says. */
  children?: ReactNode;
}

/**
 * A file field that is a field.
 *
 * `FileTrigger` opens the picker and owns no `name`, so it cannot be the file input of a form that posts a file.
 * This one is: a native `<input type="file">` — hidden from the eye, still focusable and still submitted — wrapped
 * in a label whose drawn area is the drop target. Drop assigns the files to the input itself
 * (`input.files = dataTransfer.files`), so a dropped file behaves exactly like a picked one, form submission
 * included.
 */
export const FileInput = forwardRef<HTMLInputElement, RedrickFileInputProps>(function FileInput(
  // `onDrop` is consumed here and not forwarded: the drop belongs to the drawn area, not to the hidden input.
  { label, onFiles, children, className, onDrop: _onDrop, ...props },
  ref,
) {
  const field = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const accept = (files: FileList | null) => {
    if (!files?.length) return;
    const input = field.current;
    if (input) input.files = files;
    onFiles?.(files);
  };

  const handleDrop = (event: DragEvent<HTMLSpanElement>) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer?.files ?? null);
  };

  return (
    <label
      data-rdk-part={markedName('rdk-file-input')}
      className={cx('rdk-file-input', className)}
    >
      <input
        {...props}
        ref={(node) => {
          field.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        type='file'
        {...part('rdk-file-input__field')}
        data-rdk-focus='control'
        aria-label={label}
        onChange={(event) => accept(event.target.files)}
      />
      <span
        {...part('rdk-file-input__area', 'rdk-dropzone')}
        data-rdk-focus='control'
        data-dragging={dragging ? '' : undefined}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {children}
      </span>
    </label>
  );
});

const DropZoneRoot = forwardRef<HTMLDivElement, DropZoneProps>(function DropZone({ className, ...props }, ref) {
  return (
    <RACDropZone
      ref={ref}
      data-rdk-part={markedName('rdk-dropzone')}
      data-rdk-focus='control'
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
      data-rdk-part={markedName('rdk-dropzone__label')}
      className={cx('rdk-dropzone__label', 'rdk-label--lg', className)}
      {...props}
    />
  );
});

export const DropZone = { Root: DropZoneRoot, Label: DropZoneLabel };
