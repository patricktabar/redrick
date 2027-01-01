import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { FieldShape, FieldSurface } from '../../lib/types.ts';
import { fieldGlassAttr } from '../../lib/field-axes.tsx';
import './prompt-input.css';

export interface PromptInputProps {
  /** Called with the text, and only when it is not blank. */
  onSubmit: (value: string) => void;
  /** Present while a reply is streaming: the send button becomes Stop. */
  onStop?: () => void;
  isBusy?: boolean;
  /** The field's accessible name. The placeholder is not a label. */
  label?: string;
  /** What the two icon buttons announce. Defaults are English; a product passes its own. */
  labels?: {
    send?: string;
    stop?: string;
    /**
     * The line under the field — the keyboard hint. A ReactNode, because the sentence is not the same length in
     * every language and the `<kbd>` markup may not even be the right shape; `false` removes the line, which is the
     * sanctioned way to say "this product does not need it" instead of hiding it with CSS.
     */
    hint?: ReactNode | false;
  };
  placeholder?: string;
  /** Chips above the field: attachments already picked. */
  attachments?: ReactNode;
  /**
   * Send even with an empty field.
   *
   * A composer that carries attachments has a valid send with no text: an image and nothing to say about it. The
   * component cannot know that by itself — it renders the chips, it does not own the upload — so the product says
   * it, once, instead of every product rebuilding the composer to get one branch.
   */
  allowsEmptySubmit?: boolean;
  /** Icon buttons beside the send button: attach, model picker, tools. */
  children?: ReactNode;
  disabled?: boolean;
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
  /** Grows up to this many rows, then scrolls. */
  maxRows?: number;
  /** Lines visible before the field has to grow — the starting height. `maxRows` is the ceiling. */
  rows?: number;
  defaultValue?: string;
  /** Controlled text. Omit it and the composer keeps its own state, as every field in the system does. */
  value?: string;
  /** Every keystroke, controlled or not — so a draft can be persisted without owning the field. */
  onValueChange?: (value: string) => void;
  className?: string;
}

const LINE = 24;
/** The textarea's block padding: 3px above and 3px below, so one line is 30px — the send button's height. */
const PAD = 6;

/**
 * The composer: a field that sends on Enter, breaks on Shift+Enter, and turns its button into Stop while
 * the agent is writing.
 *
 * Enter-sends is a decision, not a detail: it is right in a chat and wrong in a comment box, which is why
 * this is a component of its own and not a mode of `TextArea`.
 */
export const PromptInput = forwardRef<HTMLFormElement, PromptInputProps>(function PromptInput(
  {
    labels,
    onSubmit,
    onStop,
    isBusy = false,
    label = 'Message',
    placeholder = 'Ask anything…',
    attachments,
    allowsEmptySubmit = false,
    children,
    disabled,
    maxRows = 8,
    rows = 1,
    shape = 'rounded',
    surface = 'solid',
    defaultValue = '',
    value: controlledValue,
    onValueChange,
    className,
  },
  ref,
) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue ?? internalValue;
  const setValue = (next: string) => {
    if (controlledValue === undefined) setInternalValue(next);
    onValueChange?.(next);
  };
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Height follows the text, never below `rows` and up to `maxRows`, then the field scrolls: a composer that
  // grows without a limit eats the thread it is meant to sit under.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    field.style.blockSize = 'auto';
    const floor = rows * LINE + PAD;
    const ceiling = Math.max(maxRows, rows) * LINE + PAD;
    field.style.blockSize = `${Math.min(Math.max(field.scrollHeight, floor), ceiling)}px`;
    field.style.overflowY = field.scrollHeight > ceiling ? 'auto' : 'hidden';
  }, [value, rows, maxRows]);

  const send = () => {
    const text = value.trim();
    // Empty is a reason to refuse only when the field is the whole message.
    if ((!text && !allowsEmptySubmit) || isBusy || disabled) return;
    onSubmit(text);
    setValue('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends; Shift+Enter and Enter while an IME is composing both fall through to the browser.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const onFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };

  return (
    <form
      ref={(node) => {
        formRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-rdk-part={markedName('rdk-prompt')}
      className={cx('rdk-prompt', className)}
      onSubmit={onFormSubmit}
      data-shape={shape}
      data-surface={surface}
      data-busy={isBusy ? '' : undefined}
    >
      {attachments ? <div {...part('rdk-prompt__attachments')}>{attachments}</div> : null}
      <div
        {...part('rdk-prompt__field')}
        data-rdk-sheen='true'
        {...fieldGlassAttr(surface)}
      >
        <textarea
          ref={fieldRef}
          {...part('rdk-prompt__textarea')}
          aria-label={label}
          placeholder={placeholder}
          value={value}
          rows={rows}
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <div {...part('rdk-prompt__actions')}>
          {children}
          {isBusy && onStop ? (
            <button
              type='button'
              {...part('rdk-prompt__button')}
              data-rdk-focus='control'
              data-variant='stop'
              onClick={onStop}
              aria-label={labels?.stop ?? 'Stop generating'}
            >
              <span
                {...part('rdk-prompt__square')}
                aria-hidden='true'
              />
            </button>
          ) : (
            <button
              type='submit'
              {...part('rdk-prompt__button')}
              data-rdk-focus='control'
              disabled={(!value.trim() && !allowsEmptySubmit) || disabled}
              aria-label={labels?.send ?? 'Send message'}
            >
              <svg
                viewBox='0 0 16 16'
                width='14'
                height='14'
                aria-hidden='true'
              >
                <path
                  d='M8 13V3M8 3 3.5 7.5M8 3l4.5 4.5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.8'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </button>
          )}
        </div>
      </div>
      {labels?.hint === false ? null : (
        <p {...part('rdk-prompt__hint')}>
          {labels?.hint ?? (
            <>
              <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
            </>
          )}
        </p>
      )}
    </form>
  );
});
