import { cx, type ClassValue } from './cx.ts';

/**
 * The class, and the attribute that says what the class is.
 *
 * A Redrick element is identifiable in the DOM only by its class list — `rdk-card__header` next to
 * `rdk-card__body` next to a modifier list that grows with every prop. Anyone reading the tree has to know the
 * convention to answer "which part is this?", and a designer or a QA pass should not have to.
 *
 * `part()` writes both halves in one call, so the attribute cannot be forgotten at a call site and cannot drift
 * from the stylesheet: the value *is* the class token without its prefix, which is what lets a gate test walk a
 * rendered tree and fail when a part carries an `rdk-` class and no marker.
 *
 *   <div {...part('rdk-card__header')}>       → class="rdk-card__header" data-rdk-part="card__header"
 *   <div {...part('rdk-card', className)}>    → keeps the consumer's classes, marks the part
 *
 * The name is namespaced rather than a bare `data-part` because that attribute already means something else in
 * this repo: `lib/caret.tsx` writes `data-part='fill' | 'stroke'` and the popover and tooltip select on it.
 *
 * The value keeps the family (`card__header`, not `header`) because toasts, popovers and tooltips are portal'd
 * to `<body>`: a part that carries only its own name loses its family, which is the moment the marker stops
 * being useful to whoever is looking.
 */
export function part(token: string, ...rest: ClassValue[]): { className: string; 'data-rdk-part': string } {
  return { className: cx(token, ...rest), 'data-rdk-part': markedName(token) };
}

/**
 * The marker value for a token, for the parts whose `className` is a function — a react-aria render prop — and
 * so cannot take `part()`'s spread. Same naming table, one surface short.
 */
export function markedName(token: string): string {
  return token.replace(/^rdk-/, '');
}
