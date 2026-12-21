import { forwardRef, useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconCheck, IconCopy } from '../../lib/icons.tsx';
import './clipboard.css';

/**
 * The async clipboard API is unavailable in an iframe without `clipboard-write` and on plain http. A selected
 * textarea is old, ugly, and the only thing that works in both.
 */
export async function writeToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fall through
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(field);
  }
}

export interface UseClipboardOptions {
  /** How long the "copied" state lasts, in milliseconds. */
  resetAfter?: number;
}

/** Copy, and say so for a moment. The state is here so every copy button in the app behaves the same. */
export function useClipboard({ resetAfter = 1600 }: UseClipboardOptions = {}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string) => {
      const ok = await writeToClipboard(text);
      if (!ok) return false;
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), resetAfter);
      return true;
    },
    [resetAfter],
  );

  return { copied, copy };
}

export interface ClipboardButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** What gets copied. */
  value: string;
  /** Visible label; defaults to "Copy" / "Copied". */
  label?: string;
  copiedLabel?: string;
  /** Icon only, with the label for screen readers. */
  iconOnly?: boolean;
}

const ClipboardButton = forwardRef<HTMLButtonElement, ClipboardButtonProps>(function ClipboardButton(
  { className, value, label = 'Copy', copiedLabel = 'Copied', iconOnly = false, ...props },
  ref,
) {
  const { copied, copy } = useClipboard();

  return (
    <button
      ref={ref}
      type='button'
      data-rdk-part={markedName('rdk-clipboard')}
      data-rdk-focus='control'
      className={cx('rdk-clipboard', className)}
      data-copied={copied || undefined}
      aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
      onClick={() => void copy(value)}
      {...props}
    >
      {copied ? <IconCheck /> : <IconCopy />}
      {iconOnly ? null : <span {...part('rdk-clipboard__label')}>{copied ? copiedLabel : label}</span>}
    </button>
  );
});

export { ClipboardButton };
