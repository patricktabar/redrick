import { createElement } from 'react';
import { useDragAndDrop, type DragAndDropOptions, type DragAndDropHooks } from 'react-aria-components';
import { DropIndicator } from './tree.tsx';

export interface TreeDragAndDropOptions<T = object> extends DragAndDropOptions<T> {
  /** Render your own preview? Everything else is already wired. */
  renderDropIndicator?: DragAndDropOptions<T>['renderDropIndicator'];
}

/**
 * Drag and drop for `Tree`, with the system's drop indicator already in place. `onMove` is where the
 * reorganisation happens: React Aria tells you which keys moved and where they landed; your data,
 * your reducer.
 */
export function useTreeDragAndDrop<T = object>(options: TreeDragAndDropOptions<T>): {
  dragAndDropHooks: DragAndDropHooks<T>;
} {
  return useDragAndDrop<T>({
    ...options,
    getItems: options.getItems ?? (() => []),
    renderDropIndicator:
      options.renderDropIndicator ??
      ((target) => createElement(DropIndicator, { target })),
  });
}
