export type ClassValue = string | number | false | null | undefined;

/** Joins class names, dropping falsey values. Intentionally tiny — no clsx dependency. */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
