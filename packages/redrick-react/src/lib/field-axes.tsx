import { createContext, useContext, type ReactNode } from 'react';
import type { FieldShape, FieldSurface } from './types.ts';

export interface FieldAxesValue {
  shape: FieldShape;
  surface: FieldSurface;
}

const FieldAxesContext = createContext<FieldAxesValue>({ shape: 'rounded', surface: 'solid' });

/**
 * The shape and surface axes travel from a field root to the parts that paint its border and fill. A
 * context rather than prop drilling because a field's control, group and trigger are siblings that may be
 * composed by the consumer; the root is the one place that knows the mode.
 */
export function FieldAxesProvider({ shape, surface, children }: FieldAxesValue & { children: ReactNode }) {
  return <FieldAxesContext.Provider value={{ shape, surface }}>{children}</FieldAxesContext.Provider>;
}

export function useFieldAxes(): FieldAxesValue {
  return useContext(FieldAxesContext);
}

/** The attribute that marks the element painting the field fill as glass. */
export const fieldGlassAttr = (surface: FieldSurface): { 'data-rdk-field-glass'?: 'true' } =>
  surface === 'glass' ? { 'data-rdk-field-glass': 'true' } : {};
