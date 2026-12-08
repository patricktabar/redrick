import { createContext, useContext, type ReactNode } from 'react';

/**
 * What a field's siblings need to know about it: whether it has a value (so a clear button can
 * appear) and how to empty it (so the clear button does not have to reach into the DOM). React Aria
 * keeps the value in its own state, so the field mirrors it here rather than exposing internals.
 */
export interface FieldStateValue {
  filled: boolean;
  clear: () => void;
  /** Characters typed, and the limit when the field declares one: what a counter reads. */
  length: number;
  maxLength?: number;
  /** The field is waiting for the server: it says so instead of looking idle. */
  pending?: boolean;
  /** The field offers a show/hide toggle: a password field with `revealable`. */
  revealable?: boolean;
  /** Whether a password field is showing what it holds. */
  revealed?: boolean;
  toggleReveal?: () => void;
}

const FieldStateContext = createContext<FieldStateValue | null>(null);

export function FieldStateProvider({ value, children }: { value: FieldStateValue; children: ReactNode }) {
  return <FieldStateContext.Provider value={value}>{children}</FieldStateContext.Provider>;
}

export function useFieldState(): FieldStateValue {
  return (
    useContext(FieldStateContext) ?? { filled: false, clear: () => {}, length: 0, pending: false, revealed: false }
  );
}
