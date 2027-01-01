import {
  forwardRef,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconX } from '../../lib/icons.tsx';
import '../tag-group/tag-group.css';
import './tags-input.css';

export interface TagsInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Ignore anything past this count instead of silently dropping the oldest tag. */
  max?: number;
  /** Off by default: two tags that read the same are one tag with a typo. */
  allowDuplicates?: boolean;
  /** Characters that commit the text, in addition to Enter. A comma is what people type. */
  separators?: string[];
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  description?: string;
  errorMessage?: string;
  placeholder?: string;
  isDisabled?: boolean;
  isInvalid?: boolean;
  name?: string;
}

/**
 * Tags typed into a field. The chips are the value; the input is where the next one is written.
 *
 * Paste is the case that decides the API: people paste `ada@x, grace@y, alan@z` from a spreadsheet, so the
 * field splits on separators in pasted text instead of making one tag out of the whole clipboard.
 */
export const TagsInput = forwardRef<HTMLInputElement, TagsInputProps>(function TagsInput(
  {
    className,
    value,
    defaultValue = [],
    onValueChange,
    max,
    allowDuplicates = false,
    separators = [','],
    size = 'md',
    label,
    description,
    errorMessage,
    placeholder,
    isDisabled = false,
    isInvalid = false,
    name,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = `tags-${generatedId}`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const [draft, setDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const tags = value ?? internal;

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const normalise = (raw: string) => raw.trim();

  const add = (candidates: string[]): boolean => {
    const accepted: string[] = [];
    let blocked = false;
    for (const candidate of candidates) {
      const tag = normalise(candidate);
      if (!tag) continue;
      if (max !== undefined && tags.length + accepted.length >= max) {
        blocked = true;
        break;
      }
      const exists = [...tags, ...accepted].some((existing) => existing.toLowerCase() === tag.toLowerCase());
      if (exists && !allowDuplicates) continue;
      accepted.push(tag);
    }
    if (!accepted.length) {
      // Say why nothing happened: a keystroke that vanishes reads as a broken field.
      if (blocked) setAnnouncement(`Maximum of ${max} tags reached.`);
      return false;
    }
    commit([...tags, ...accepted]);
    setAnnouncement(
      `${accepted.length} tag${accepted.length > 1 ? 's' : ''} added. ${tags.length + accepted.length} in total.`,
    );
    return true;
  };

  const removeAt = (index: number) => {
    const tag = tags[index];
    commit(tags.filter((_, position) => position !== index));
    setAnnouncement(`${tag} removed. ${tags.length - 1} left.`);
    inputRef.current?.focus();
  };

  // Splitting on each separator in turn: no character class to escape, and a separator may be a word.
  const splitDraft = (text: string) => {
    let parts = [text];
    for (const separator of [...separators, '\n']) {
      if (!separator) continue;
      parts = parts.flatMap((part) => part.split(separator));
    }
    return parts;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || separators.includes(event.key)) {
      if (event.key !== 'Tab') event.preventDefault();
      if (!draft.trim()) return;
      // Only clear what was accepted: a rejected tag stays in the field, where it can be fixed.
      if (add(splitDraft(draft))) setDraft('');
      return;
    }
    if (event.key === 'Backspace' && draft === '' && tags.length) {
      event.preventDefault();
      removeAt(tags.length - 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text');
    if (!separators.some((separator) => text.includes(separator)) && !text.includes('\n')) return;
    event.preventDefault();
    if (add(splitDraft(text))) setDraft('');
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value);

  const handleBlur = () => {
    // Leaving the field keeps what was typed: losing a half-finished tag is the worst of both outcomes.
    if (!draft.trim()) return;
    if (add(splitDraft(draft))) setDraft('');
  };

  const describedBy = [description ? descriptionId : '', errorMessage ? errorId : ''].filter(Boolean).join(' ');
  const full = max !== undefined && tags.length >= max;

  return (
    <div
      data-rdk-part={markedName('rdk-tags-input')}
      className={cx('rdk-tags-input', className)}
      data-size={size}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      {...props}
    >
      {label ? (
        <label
          {...part('rdk-tags-input__label', 'rdk-label--md')}
          htmlFor={inputId}
        >
          {label}
        </label>
      ) : null}
      <div
        {...part('rdk-tags-input__frame')}
        data-rdk-sheen='true'
        data-rdk-focus='container'
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
      >
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            {...part('rdk-tag', 'rdk-tags-input__tag')}
            data-shape='rounded'
            data-size='sm'
          >
            <span {...part('rdk-tag__label')}>{tag}</span>
            <button
              type='button'
              {...part('rdk-tag__remove', 'rdk-tags-input__remove')}
              aria-label={`Remove ${tag}`}
              disabled={isDisabled}
              onClick={() => removeAt(index)}
            >
              <IconX />
            </button>
          </span>
        ))}
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          id={inputId}
          name={name}
          {...part('rdk-tags-input__entry')}
          data-rdk-focus='control'
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={handleBlur}
          disabled={isDisabled}
          placeholder={tags.length ? undefined : placeholder}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy || undefined}
          autoComplete='off'
        />
      </div>
      <span
        {...part('rdk-tags-input__sr')}
        aria-live='polite'
      >
        {announcement}
      </span>
      {description ? (
        <p
          id={descriptionId}
          {...part('rdk-tags-input__description')}
        >
          {full ? `That is the maximum — remove one to add another.` : description}
        </p>
      ) : null}
      {errorMessage ? (
        <p
          id={errorId}
          {...part('rdk-tags-input__error')}
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
});
