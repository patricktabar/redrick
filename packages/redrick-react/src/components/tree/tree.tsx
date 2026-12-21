import {
  Button as RACButton,
  DropIndicator as RACDropIndicator,
  type DropIndicatorProps,
  type Selection,
  type SectionProps,
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  TreeSection as RACTreeSection,
  Header as RACHeader,
  type ButtonProps,
  type TreeItemProps,
  type TreeProps,
} from 'react-aria-components';
import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
// The row reuses the checkbox's box, so it has to bring its stylesheet along.
import '../checkbox/checkbox.css';
import './tree.css';

type Key = string | number;

interface SelectionApi {
  selected: Set<Key>;
  showCheckboxes: boolean;
  toggle: (key: Key) => void;
  state: (key: Key) => { isSelected: boolean; isMixed: boolean };
}

const TreeSelectionContext = createContext<SelectionApi | null>(null);

/**
 * The hierarchy, read from the declarative children — the same tree the collection builds, but as plain
 * keys. Cascade needs to know which rows are inside which, and a collapsed row's children are not in the
 * DOM to be discovered.
 */
function readHierarchy(children: ReactNode): Map<Key, Key[]> {
  const map = new Map<Key, Key[]>();
  const walk = (nodes: ReactNode, parent?: Key) => {
    Children.toArray(nodes).forEach((child) => {
      if (!isValidElement(child)) return;
      const props = child.props as { id?: Key; children?: ReactNode };
      if (child.type === Item && props.id !== undefined) {
        if (parent !== undefined) map.set(parent, [...(map.get(parent) ?? []), props.id]);
        if (!map.has(props.id)) map.set(props.id, []);
        walk(props.children, props.id);
        return;
      }
      walk(props.children, parent);
    });
  };
  walk(children);
  return map;
}

function descendantsOf(map: Map<Key, Key[]>, key: Key): Key[] {
  const out: Key[] = [];
  const stack = [...(map.get(key) ?? [])];
  while (stack.length) {
    const next = stack.pop()!;
    out.push(next);
    stack.push(...(map.get(next) ?? []));
  }
  return out;
}

function ancestorsOf(map: Map<Key, Key[]>, key: Key): Key[] {
  const out: Key[] = [];
  let cursor: Key | undefined = key;
  for (;;) {
    const [parent] = [...map.entries()].find(([, kids]) => kids.includes(cursor as Key)) ?? [];
    if (parent === undefined) return out;
    out.push(parent);
    cursor = parent;
  }
}

export interface TreeRootProps extends TreeProps<object> {
  /** Draw a selection checkbox on every row. The row stays the only interactive target. */
  showCheckboxes?: boolean;
  /** A parent selects and deselects its whole subtree, and reflects whether all of it is selected. */
  cascade?: boolean;
}

/**
 * The line that says where a dragged row will land. React Aria places it; we only draw it, and a drop
 * *onto* a folder is a different gesture from a drop *between* rows, so it looks different.
 */
const DropIndicator = forwardRef<HTMLDivElement, DropIndicatorProps>(function TreeDropIndicator(
  { className, ...props },
  ref,
) {
  return (
    <RACDropIndicator
      ref={ref}
      data-rdk-part={markedName('rdk-tree__drop')}
      className={(renderProps) =>
        cx(
          'rdk-tree__drop',
          `rdk-tree__drop--${props.target.type === 'item' ? props.target.dropPosition : 'root'}`,
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Root = forwardRef<HTMLDivElement, TreeRootProps>(function TreeRoot(
  {
    className,
    children,
    showCheckboxes = false,
    cascade = false,
    selectionMode,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    ...props
  },
  ref,
) {
  const hierarchy = useMemo(() => readHierarchy(typeof children === 'function' ? [] : children), [children]);
  const [internal, setInternal] = useState<Set<Key>>(() => new Set(defaultSelectedKeys ?? []));
  const controlled = selectedKeys !== undefined;
  const current = controlled ? new Set(selectedKeys === 'all' ? [...hierarchy.keys()] : selectedKeys) : internal;

  const commit = (next: Set<Key>) => {
    if (!controlled) setInternal(next);
    onSelectionChange?.(next as unknown as Selection);
  };

  /** One selection change, corrected for cascade: subtree follows the row, ancestors follow their children. */
  const commitWithCascade = (raw: Set<Key>) => {
    if (!cascade) return commit(raw);
    const next = new Set(raw);
    const added = [...next].filter((key) => !current.has(key));
    const removed = [...current].filter((key) => !next.has(key));
    for (const key of added) descendantsOf(hierarchy, key).forEach((d) => next.add(d));
    for (const key of removed) descendantsOf(hierarchy, key).forEach((d) => next.delete(d));
    const touched = [...new Set([...added, ...removed].flatMap((key) => ancestorsOf(hierarchy, key)))];
    for (const ancestor of touched) {
      const kids = hierarchy.get(ancestor) ?? [];
      if (kids.length && kids.every((kid) => next.has(kid))) next.add(ancestor);
      else next.delete(ancestor);
    }
    commit(next);
  };

  const api: SelectionApi = {
    selected: current,
    showCheckboxes,
    toggle: (key) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      commitWithCascade(next);
    },
    state: (key) => {
      const kids = descendantsOf(hierarchy, key);
      const isSelected = current.has(key);
      return {
        isSelected,
        isMixed: !isSelected && kids.some((kid) => current.has(kid)),
      };
    },
  };

  return (
    <TreeSelectionContext.Provider value={api}>
      {/* Always controlled: cascade has to own the set, or `aria-selected` and the checkbox disagree. */}
      <RACTree
        ref={ref}
        data-rdk-part={markedName('rdk-tree')}
        className={(renderProps) =>
          cx('rdk-tree', typeof className === 'function' ? className(renderProps) : className)
        }
        selectionMode={selectionMode ?? (showCheckboxes ? 'multiple' : undefined)}
        selectedKeys={current as unknown as 'all' | Iterable<Key>}
        onSelectionChange={(keys) => {
          if (keys === 'all') return commitWithCascade(new Set(hierarchy.keys()));
          commitWithCascade(new Set(keys));
        }}
        {...props}
      >
        {children}
      </RACTree>
    </TreeSelectionContext.Provider>
  );
});

const Item = forwardRef<HTMLDivElement, TreeItemProps<object>>(function TreeItem(
  { className, children, ...props },
  ref,
) {
  const { id } = props;
  return (
    <RACTreeItem
      ref={ref}
      data-rdk-part={markedName('rdk-tree__item')}
      className={(renderProps) =>
        cx('rdk-tree__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {Children.map(children, (child) =>
        isValidElement(child) && child.type === ItemContent && id !== undefined
          ? cloneElement(child as ReactElement<{ itemKey?: Key }>, { itemKey: id })
          : child,
      )}
    </RACTreeItem>
  );
});

const ItemContent = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode; itemKey?: Key }>(
  function TreeItemContent({ className, children, itemKey }, ref) {
    const selection = useContext(TreeSelectionContext);
    const state = selection && itemKey !== undefined ? selection.state(itemKey) : null;
    const list = Children.toArray(children);
    const box =
      selection?.showCheckboxes && state ? (
        /* Decorative: the row is the control, so the checkbox must not be a second one inside it. */
        <span
          key='rdk-tree-checkbox'
          aria-hidden='true'
          data-size='md'
          data-selected={state.isSelected || undefined}
          data-indeterminate={state.isMixed || undefined}
          {...part('rdk-checkbox', 'rdk-tree__checkbox')}
        >
          <span {...part('rdk-checkbox__box')} />
        </span>
      ) : null;
    // The disclosure comes first, then the box, then the label — the order the eye reads a file tree in.
    const chevronAt = Children.toArray(children).findIndex(
      (child) => isValidElement(child) && child.type === ExpandButton,
    );
    // A leaf has no chevron, but its box still has to line up with the folder boxes above it.
    const spacer =
      box && chevronAt < 0 ? (
        <span
          key='rdk-tree-spacer'
          aria-hidden='true'
          {...part('rdk-tree__spacer')}
        />
      ) : null;
    const content = box
      ? chevronAt >= 0
        ? [...list.slice(0, chevronAt + 1), box, ...list.slice(chevronAt + 1)]
        : [spacer, box, ...list]
      : list;

    return (
      <RACTreeItemContent>
        <div
          ref={ref}
          data-rdk-part={markedName('rdk-tree__content')}
          data-rdk-focus='control'
          className={cx('rdk-tree__content', className)}
        >
          {content}
        </div>
      </RACTreeItemContent>
    );
  },
);

const ExpandButton = forwardRef<HTMLButtonElement, ButtonProps>(function TreeExpandButton(
  { className, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      slot='chevron'
      data-rdk-part={markedName('rdk-tree__chevron')}
      className={(renderProps) =>
        cx('rdk-tree__chevron', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Section = forwardRef<HTMLDivElement, SectionProps<object>>(function TreeSectionRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACTreeSection
      ref={ref}
      data-rdk-part={markedName('rdk-tree__section')}
      className={cx('rdk-tree__section', className)}
      {...props}
    />
  );
});

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function TreeSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        data-rdk-part={markedName('rdk-tree__section-header')}
        className={cx('rdk-tree__section-header', className)}
        {...props}
      />
    );
  },
);

export { DropIndicator };

export const Tree = { Root, Item, ItemContent, ExpandButton, Section, SectionHeader, DropIndicator };
