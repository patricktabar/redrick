import type { Key, ReactNode } from 'react';
import {
  Toast,
  ToastQueue,
  showToast,
  TOAST_TIMEOUT,
  type ToastAction,
  type ToastContent,
  type ToastProps,
} from './toast.tsx';

export interface ToasterOptions {
  /** Life of a toast, in milliseconds. `null` means it waits for the user. */
  timeout?: number | null;
  /** How many toasts stay visible before the rest fold behind a counter. */
  maxVisible?: number;
}

export interface Toaster {
  /** The queue, for anything the helpers do not cover. */
  queue: ToastQueue;
  /** Mount once, near the app root: `<toaster.View />`. */
  View: (props: Omit<ToastProps, 'queue'>) => ReactNode;
  show: (content: ToastContent, options?: { timeout?: number | null }) => Key;
  info: (title: ReactNode, description?: ReactNode, options?: { action?: ToastAction; timeout?: number | null }) => Key;
  success: (
    title: ReactNode,
    description?: ReactNode,
    options?: { action?: ToastAction; timeout?: number | null },
  ) => Key;
  warning: (
    title: ReactNode,
    description?: ReactNode,
    options?: { action?: ToastAction; timeout?: number | null },
  ) => Key;
  error: (
    title: ReactNode,
    description?: ReactNode,
    options?: { action?: ToastAction; timeout?: number | null },
  ) => Key;
  dismiss: (key: Key) => void;
  dismissAll: () => void;
}

/**
 * An app-owned toaster: one queue, one region, and short call sites (`toaster.success('Saved')`).
 *
 * This is not a module-level singleton on purpose. A hidden global would share state between server
 * requests, leak between tests, and land in the wrong region when two apps or two themes share a page.
 * The app creates the toaster, mounts `<toaster.View />` once, and imports the same object where it
 * needs to notify — that is the whole contract.
 */
export function createToaster(options: ToasterOptions = {}): Toaster {
  // The queue only owns the stack size; the life of a toast is decided when it is added.
  const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: options.maxVisible ?? 3 });
  const defaultTimeout = options.timeout === undefined ? TOAST_TIMEOUT : options.timeout;

  const push = (
    tone: ToastContent['tone'],
    title: ReactNode,
    description?: ReactNode,
    extra?: { action?: ToastAction; timeout?: number | null },
  ) => {
    const content: ToastContent = { title, description, tone, action: extra?.action };
    return showToast(queue, content, { timeout: extra?.timeout === undefined ? defaultTimeout : extra.timeout });
  };

  return {
    queue,
    View: (props) => (
      <Toast
        queue={queue}
        maxVisible={options.maxVisible ?? 3}
        {...props}
      />
    ),
    show: (content, showOptions) =>
      showToast(queue, content, { timeout: showOptions?.timeout === undefined ? defaultTimeout : showOptions.timeout }),
    info: (title, description, extra) => push('neutral', title, description, extra),
    success: (title, description, extra) => push('success', title, description, extra),
    warning: (title, description, extra) => push('warning', title, description, extra),
    error: (title, description, extra) => push('danger', title, description, extra),
    dismiss: (key) => queue.close(String(key)),
    dismissAll: () => queue.clear(),
  };
}
