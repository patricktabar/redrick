import { createContext, useContext, type ReactNode } from 'react';

/**
 * What a field's siblings need to know about it: whether it has a value (so a clear button can
 * appear) and how to empty it (so the clear button does not have to reach into the DOM). React Aria
 * keeps the value in its own state, so the field mirrors it here rather than exposing internals.
 */
export interface FieldStateValue {
  filled: boolean;
  clear: () => void;
}

const FieldStateContext = createContext<FieldStateValue | null>(null);

export function FieldStateProvider({ value, children }: { value: FieldStateValue; children: ReactNode }) {
  return <FieldStateContext.Provider value={value}>{children}</FieldStateContext.Provider>;
}

export function useFieldState(): FieldStateValue {
  return useContext(FieldStateContext) ?? { filled: false, clear: () => {} };
}
