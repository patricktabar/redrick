import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { IconCheck, IconX } from '../../lib/icons.tsx';
import { markedName } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './editable.css';

export const EDITABLE_ACTIVATION = ['click', 'dblclick', 'focus', 'none'] as const;
export type EditableActivation = (typeof EDITABLE_ACTIVATION)[number];
export const EDITABLE_SUBMIT = ['enter', 'blur', 'both', 'none'] as const;
export type EditableSubmit = (typeof EDITABLE_SUBMIT)[number];

export interface EditableProps {
  /** Controlled value. Leave undefined and the component keeps its own. */
  value?: string;
  defaultValue?: string;
  /** Fires on every keystroke, while the editor is open. */
  onValueChange?: (value: string) => void;
  /** Fires when the value is committed — Enter, blur, or the submit control. */
  onCommit?: (value: string) => void;
  /** Fires when the edit is abandoned — Escape, or the cancel control. */
  onCancel?: () => void;
  /**
   * Returns an error message to refuse the value, or nothing to accept it. A refused commit keeps the editor
   * open: closing on a value the caller rejected would drop what the person typed.
   */
  onValidate?: (value: string) => string | null | undefined;
  /** How the preview turns into an editor. `click` by default — see the README for why not `focus`. */
  activationMode?: EditableActivation;
  /** What commits the value. `both` is Enter and blur. */
  submitMode?: EditableSubmit;
  /** Select the whole value when the editor opens, so typing replaces it. */
  selectOnFocus?: boolean;
  /** A textarea instead of an input: Enter breaks the line and Cmd/Ctrl+Enter commits. */
  multiline?: boolean;
  /** What the preview says with an empty value. The editor's placeholder is `placeholder` on the parts. */
  placeholder?: string | { preview?: string; edit?: string };
  isDisabled?: boolean;
  isReadOnly?: boolean;
  maxLength?: number;
  size?: ControlSize;
  id?: string;
  className?: string;
  children?: ReactNode;
}

interface EditableContextValue {
  fieldId: string;
  previewId: string;
  isEditing: boolean;
  value: string;
  draft: string;
  error?: string;
  isDisabled: boolean;
  isReadOnly: boolean;
  multiline: boolean;
  maxLength?: number;
  size: ControlSize;
  placeholder: { preview?: string; edit?: string };
  selectOnFocus: boolean;
  submitMode: EditableSubmit;
  activationMode: EditableActivation;
  edit: () => void;
  setDraft: (value: string) => void;
  commit: () => void;
  cancel: () => void;
  previewRef: React.RefObject<HTMLButtonElement | null>;
  registerPreview: (node: HTMLButtonElement | null) => void;
  registerInput: (node: HTMLInputElement | HTMLTextAreaElement | null) => void;
}

const EditableContext = createContext<EditableContextValue | null>(null);
const useEditable = () => useContext(EditableContext);

/**
 * Inline editing: text that becomes a field when you click it, and goes back to text when you are done.
 *
 * The preview and the editor inherit the caller's type — neither sets a family, a size or a weight, so an
 * editable title stays a title while it is being edited instead of shrinking to a form control.
 */
const EditableRoot = forwardRef<HTMLDivElement, EditableProps>(function EditableRoot(
  {
    value: controlledValue,
    defaultValue = '',
    onValueChange,
    onCommit,
    onCancel,
    onValidate,
    activationMode = 'click',
    submitMode = 'both',
    selectOnFocus = true,
    multiline = false,
    placeholder,
    isDisabled = false,
    isReadOnly = false,
    maxLength,
    size = 'md',
    id,
    className,
    children,
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `rdk-editable-${autoId}`;
  const previewId = `${fieldId}-preview`;
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlledValue ?? uncontrolled;
  const [isEditing, setEditing] = useState(false);
  const [draft, setDraftState] = useState(value);
  const [error, setError] = useState<string | undefined>(undefined);

  const previewRef = useRef<HTMLButtonElement | null>(null);
  /* The focus goes back to the preview after commit and cancel — but only from an effect, so it lands after the
   * preview is shown again. A frame callback would race with the render. */
  const shouldRefocus = useRef(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const registerPreview = useCallback((node: HTMLButtonElement | null) => {
    previewRef.current = node;
  }, []);
  const registerInput = useCallback((node: HTMLInputElement | HTMLTextAreaElement | null) => {
    inputRef.current = node;
  }, []);

  const resolvedPlaceholder =
    typeof placeholder === 'string' ? { preview: placeholder, edit: placeholder } : (placeholder ?? {});

  const setDraft = (next: string) => {
    setDraftState(next);
    setError(undefined);
    onValueChange?.(next);
  };

  const edit = () => {
    if (isDisabled || isReadOnly || isEditing) return;
    setDraftState(value);
    setError(undefined);
    setEditing(true);
  };

  const commit = () => {
    if (!isEditing) return;
    if (submitMode === 'none') return;
    const message = onValidate?.(draft);
    if (message) {
      setError(message);
      inputRef.current?.focus();
      return;
    }
    if (controlledValue === undefined) setUncontrolled(draft);
    shouldRefocus.current = true;
    setEditing(false);
    onCommit?.(draft);
  };

  const cancel = () => {
    if (!isEditing) return;
    setDraftState(value);
    setError(undefined);
    shouldRefocus.current = true;
    setEditing(false);
    onCancel?.();
  };

  useEffect(() => {
    if (isEditing) return;
    if (!shouldRefocus.current) return;
    shouldRefocus.current = false;
    previewRef.current?.focus();
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    const node = inputRef.current;
    if (!node) return;
    node.focus();
    if (selectOnFocus) node.select();
  }, [isEditing, selectOnFocus]);

  return (
    <EditableContext.Provider
      value={{
        fieldId,
        previewId,
        isEditing,
        value,
        draft,
        error,
        isDisabled,
        isReadOnly,
        multiline,
        maxLength,
        size,
        placeholder: resolvedPlaceholder,
        selectOnFocus,
        submitMode,
        activationMode,
        edit,
        setDraft,
        commit,
        cancel,
        previewRef,
        registerPreview,
        registerInput,
      }}
    >
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-editable')}
        className={cx('rdk-editable', className)}
        data-editing={isEditing ? '' : undefined}
        data-disabled={isDisabled ? '' : undefined}
        data-readonly={isReadOnly ? '' : undefined}
        data-invalid={error ? '' : undefined}
        data-multiline={multiline ? '' : undefined}
        data-size={size}
      >
        {children}
      </div>
    </EditableContext.Provider>
  );
});

const EditableLabel = forwardRef<HTMLLabelElement, { className?: string; children?: ReactNode }>(function EditableLabel(
  { className, children, ...props },
  ref,
) {
  const editable = useEditable();
  return (
    <label
      ref={ref}
      htmlFor={editable?.fieldId}
      id={editable ? `${editable.fieldId}-label` : undefined}
      data-rdk-part={markedName('rdk-editable__label')}
      className={cx('rdk-editable__label', 'rdk-label--sm', className)}
      {...props}
    >
      {children}
    </label>
  );
});

const EditablePreview = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function EditablePreview(
  { className, children, ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable) return null;
  const { isEditing, isDisabled, isReadOnly, value, placeholder, activationMode } = editable;
  const shown = value === '' ? (placeholder.preview ?? 'Empty') : value;

  const activate = () => {
    if (activationMode === 'none') return;
    editable.edit();
  };

  return (
    <button
      {...props}
      ref={(node: HTMLButtonElement | null) => {
        editable.registerPreview(node);
        if (typeof ref === 'function') (ref as (value: HTMLButtonElement | null) => void)(node);
        else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      }}
      type='button'
      id={editable.previewId}
      tabIndex={isEditing ? -1 : undefined}
      disabled={isDisabled}
      aria-readonly={isReadOnly || undefined}
      data-rdk-part={markedName('rdk-editable__preview')}
      data-rdk-focus='control'
      className={cx('rdk-editable__preview', className)}
      data-placeholder={value === '' ? '' : undefined}
      onClick={activationMode === 'click' ? activate : undefined}
      onDoubleClick={activationMode === 'dblclick' ? activate : undefined}
      onKeyDown={(event) => {
        if (activationMode === 'click' && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          activate();
        }
      }}
      onFocus={() => {
        if (activationMode === 'focus') activate();
      }}
    >
      {children ?? shown}
    </button>
  );
});

type EditableInputProps = InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>;

const EditableInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, EditableInputProps>(function EditableInput(
  { className, ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable) return null;
  const { isEditing, isDisabled, multiline, draft, setDraft, error, maxLength } = editable;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      editable.cancel();
      return;
    }
    const submitsOnEnter = editable.submitMode === 'enter' || editable.submitMode === 'both';
    const isEnter = event.key === 'Enter';
    /* In a textarea Enter belongs to the text; the commit is the chord every editor uses for it. */
    const isChord = isEnter && (event.metaKey || event.ctrlKey);
    if (isEnter && (multiline ? !isChord : submitsOnEnter)) {
      event.preventDefault();
      editable.commit();
    }
  };

  const shared = {
    id: editable.fieldId,
    value: draft,
    maxLength,
    disabled: isDisabled,
    'aria-invalid': error ? true : undefined,
    'aria-errormessage': error ? `${editable.fieldId}-error` : undefined,
    'aria-label': undefined,
    'data-rdk-part': markedName('rdk-editable__input'),
    className: cx('rdk-editable__input', className),
    onChange: (event: { target: { value: string } }) => setDraft(event.target.value),
    onKeyDown,
    onBlur: () => {
      /* Blur commits only when the value is valid; a refused value keeps the editor open rather than
       * dropping what was typed. */
      if (editable.submitMode === 'blur' || editable.submitMode === 'both') editable.commit();
    },
    hidden: !isEditing,
  } as const;

  if (multiline) {
    return (
      <textarea
        {...props}
        {...shared}
        ref={(node: HTMLTextAreaElement | null) => {
          editable.registerInput(node);
          if (typeof ref === 'function') (ref as (value: HTMLTextAreaElement | null) => void)(node);
          else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        }}
        rows={2}
      />
    );
  }
  return (
    <input
      {...props}
      {...shared}
      type='text'
      ref={(node: HTMLInputElement | null) => {
        editable.registerInput(node);
        if (typeof ref === 'function') (ref as (value: HTMLInputElement | null) => void)(node);
        else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
      }}
    />
  );
});

const EditableControls = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function EditableControls(
  { className, children, ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable?.isEditing) return null;
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-editable__controls')}
      className={cx('rdk-editable__controls', className)}
      {...props}
    >
      {children}
    </div>
  );
});

/*
 * Submit and Cancel are square icon buttons, the same size as each other: a check and a cross. A pair of
 * text buttons ("Save" / "Cancel") sat on different widths and read as two different controls; the icon
 * pair is compact enough for a table cell and mirrors itself. The words do not disappear — they become
 * the accessible name, from `children` when it is a string, from `aria-label` when given, otherwise the
 * default. A non-string child is rendered as the content, for a caller who brings their own glyph.
 */
const EditableSubmit = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function EditableSubmit(
  { className, children, 'aria-label': ariaLabel, ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable) return null;
  const label = ariaLabel ?? (typeof children === 'string' ? children : 'Save');
  return (
    <button
      ref={ref}
      type='button'
      data-rdk-part={markedName('rdk-editable__control')}
      data-rdk-focus='control'
      data-action='submit'
      aria-label={label}
      className={cx('rdk-editable__control', 'rdk-editable__control--submit', className)}
      onClick={editable.commit}
      {...props}
    >
      {typeof children === 'string' || children === undefined ? <IconCheck aria-hidden='true' /> : children}
    </button>
  );
});

const EditableCancel = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function EditableCancel(
  { className, children, 'aria-label': ariaLabel, ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable) return null;
  const label = ariaLabel ?? (typeof children === 'string' ? children : 'Cancel');
  return (
    <button
      ref={ref}
      type='button'
      data-rdk-part={markedName('rdk-editable__control')}
      data-rdk-focus='control'
      data-action='cancel'
      aria-label={label}
      className={cx('rdk-editable__control', 'rdk-editable__control--cancel', className)}
      onClick={editable.cancel}
      {...props}
    >
      {typeof children === 'string' || children === undefined ? <IconX aria-hidden='true' /> : children}
    </button>
  );
});

/** The way in when `activationMode='none'`: the caller decides where the pencil lives. */
const EditableTrigger = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function EditableTrigger(
  { className, children = 'Edit', ...props },
  ref,
) {
  const editable = useEditable();
  if (!editable || editable.isEditing) return null;
  return (
    <button
      ref={ref}
      type='button'
      data-rdk-part={markedName('rdk-editable__control')}
      data-rdk-focus='control'
      className={cx('rdk-editable__control', 'rdk-editable__control--edit', className)}
      disabled={editable.isDisabled}
      onClick={editable.edit}
      {...props}
    >
      {children}
    </button>
  );
});

export const Editable = Object.assign(EditableRoot, {
  Label: EditableLabel,
  Preview: EditablePreview,
  Input: EditableInput,
  Controls: EditableControls,
  Submit: EditableSubmit,
  Cancel: EditableCancel,
  Edit: EditableTrigger,
});
