import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { IconDragHandle, IconPlus, IconRefresh } from '../../lib/icons.tsx';
import { markedName, part } from '../../lib/part.ts';
import { Menu } from '../menu/menu.tsx';
import './block.css';

export interface BlockTypeOption {
  id: string;
  label: string;
}

/** The block types the Turn into submenu offers unless the caller supplies its own. */
export const BLOCK_TYPES: readonly BlockTypeOption[] = [
  { id: 'paragraph', label: 'Paragraph' },
  { id: 'heading', label: 'Heading' },
  { id: 'quote', label: 'Quote' },
  { id: 'list', label: 'Bulleted list' },
];

export interface BlockLabels {
  /** Accessible name of the list. */
  list?: string;
  /** The gutter's add control. */
  add?: string;
  /** The grip that opens the block menu and starts a drag. */
  handle?: string;
  moveUp?: string;
  moveDown?: string;
  turnInto?: string;
  /** Live-region sentence after a reorder. */
  moved?: (position: number, total: number) => string;
  /** Live-region sentence after Turn into. */
  turnedInto?: (type: string) => string;
}

interface ResolvedBlockLabels {
  list: string;
  add: string;
  handle: string;
  moveUp: string;
  moveDown: string;
  turnInto: string;
  moved: (position: number, total: number) => string;
  turnedInto: (type: string) => string;
}

const DEFAULT_LABELS: ResolvedBlockLabels = {
  list: 'Blocks',
  add: 'Add block below',
  handle: 'Block actions',
  moveUp: 'Move up',
  moveDown: 'Move down',
  turnInto: 'Turn into',
  moved: (position, total) => `Moved to position ${position} of ${total}`,
  turnedInto: (type) => `Turned into ${type}`,
};

const resolveLabels = (labels?: BlockLabels): ResolvedBlockLabels => ({
  list: labels?.list ?? DEFAULT_LABELS.list,
  add: labels?.add ?? DEFAULT_LABELS.add,
  handle: labels?.handle ?? DEFAULT_LABELS.handle,
  moveUp: labels?.moveUp ?? DEFAULT_LABELS.moveUp,
  moveDown: labels?.moveDown ?? DEFAULT_LABELS.moveDown,
  turnInto: labels?.turnInto ?? DEFAULT_LABELS.turnInto,
  moved: labels?.moved ?? DEFAULT_LABELS.moved,
  turnedInto: labels?.turnedInto ?? DEFAULT_LABELS.turnedInto,
});

export type DropPosition = 'before' | 'after';

export interface DropTarget {
  id: string;
  position: DropPosition;
}

interface SortableContextValue {
  ids: string[];
  types: readonly BlockTypeOption[];
  labels: ResolvedBlockLabels;
  draggingId: string | null;
  dropTarget: DropTarget | null;
  registerItem: (id: string, node: HTMLElement | null) => void;
  getOrderedItems: () => { id: string; node: HTMLElement }[];
  moveBy: (id: string, delta: number) => void;
  moveTo: (id: string, targetIndex: number) => void;
  setDrag: (id: string | null, target?: DropTarget | null) => void;
  announce: (message: string) => void;
  onAddBelow?: (id: string) => void;
  onTurnInto?: (id: string, type: string) => void;
}

const SortableContext = createContext<SortableContextValue | null>(null);
const useSortable = () => useContext(SortableContext);

interface BlockContextValue {
  id: string;
  type: string;
  index: number;
  total: number;
  dragging: boolean;
  labels: ResolvedBlockLabels;
  types: readonly BlockTypeOption[];
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  addBelow: () => void;
  turnInto: (type: string) => void;
  moveBy: (delta: number) => void;
}

const BlockContext = createContext<BlockContextValue | null>(null);
const useBlock = () => useContext(BlockContext);

export interface SortableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Ordered block ids. Controlled: `onReorder` receives the next array. */
  ids: string[];
  onReorder?: (ids: string[]) => void;
  onAddBelow?: (id: string) => void;
  onTurnInto?: (id: string, type: string) => void;
  /** Choices offered by Turn into. Defaults to `BLOCK_TYPES`. */
  types?: readonly BlockTypeOption[];
  labels?: BlockLabels;
  children?: ReactNode;
}

/**
 * Vertical reordering for a list of blocks.
 *
 * Pointer drag runs on pointer events (not HTML5 drag-and-drop) so touch, pen and mouse share one
 * path, and the same reorder is reachable from the keyboard: the block menu's Move up / Move down
 * items and Ctrl/Cmd + ArrowUp / ArrowDown while a block has focus. The list carries list semantics
 * and a polite live region announces the new position.
 */
const SortableRoot = forwardRef<HTMLDivElement, SortableProps>(function SortableRoot(
  { ids, onReorder, onAddBelow, onTurnInto, types = BLOCK_TYPES, labels, className, children, ...props },
  ref,
) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [message, setMessage] = useState('');
  const itemsRef = useRef(new Map<string, HTMLElement>());
  const resolvedLabels = useMemo(() => resolveLabels(labels), [labels]);
  const latest = useRef({ ids, onReorder, labels: resolvedLabels });
  useEffect(() => {
    latest.current = { ids, onReorder, labels: resolvedLabels };
  }, [ids, onReorder, resolvedLabels]);

  const registerItem = useCallback((id: string, node: HTMLElement | null) => {
    if (node) itemsRef.current.set(id, node);
    else itemsRef.current.delete(id);
  }, []);

  const getOrderedItems = useCallback(() => {
    const out: { id: string; node: HTMLElement }[] = [];
    for (const id of latest.current.ids) {
      const node = itemsRef.current.get(id);
      if (node) out.push({ id, node });
    }
    return out;
  }, []);

  const announce = useCallback((next: string) => {
    setMessage(next);
  }, []);

  const moveTo = useCallback((id: string, targetIndex: number) => {
    const current = latest.current.ids;
    const from = current.indexOf(id);
    if (from === -1) return;
    const clamped = Math.max(0, Math.min(current.length - 1, targetIndex));
    if (clamped === from) return;
    const next = current.filter((item) => item !== id);
    next.splice(clamped, 0, id);
    latest.current.onReorder?.(next);
    setMessage(latest.current.labels.moved(clamped + 1, current.length));
  }, []);

  const moveBy = useCallback(
    (id: string, delta: number) => {
      const current = latest.current.ids;
      const from = current.indexOf(id);
      if (from === -1) return;
      moveTo(id, from + delta);
    },
    [moveTo],
  );

  const setDrag = useCallback((id: string | null, target: DropTarget | null = null) => {
    setDraggingId(id);
    setDropTarget(target);
  }, []);

  const context: SortableContextValue = useMemo(
    () => ({
      ids,
      types,
      labels: resolvedLabels,
      draggingId,
      dropTarget,
      registerItem,
      getOrderedItems,
      moveBy,
      moveTo,
      setDrag,
      announce,
      onAddBelow,
      onTurnInto,
    }),
    [
      ids,
      types,
      resolvedLabels,
      draggingId,
      dropTarget,
      registerItem,
      getOrderedItems,
      moveBy,
      moveTo,
      setDrag,
      announce,
      onAddBelow,
      onTurnInto,
    ],
  );

  return (
    <SortableContext.Provider value={context}>
      <div
        ref={ref}
        {...props}
        role={props.role ?? 'list'}
        aria-label={props['aria-label'] ?? resolvedLabels.list}
        {...part('rdk-block__list', className)}
      >
        {children}
        <div
          {...part('rdk-block__live')}
          role='status'
          aria-live='polite'
          aria-atomic='true'
        >
          {message}
        </div>
      </div>
    </SortableContext.Provider>
  );
});

export interface BlockRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'onChange'> {
  /** Stable identity. Kept across Turn into and written to the root's DOM id. */
  id: string;
  /** Controlled block type. */
  type?: string;
  defaultType?: string;
  onTurnInto?: (id: string, type: string) => void;
  onAddBelow?: (id: string) => void;
  labels?: BlockLabels;
  /** Replace the default gutter (`+` and grip) when a block needs its own chrome. */
  gutter?: ReactNode;
  children?: ReactNode;
}

const BlockRoot = forwardRef<HTMLDivElement, BlockRootProps>(function BlockRoot(
  {
    id,
    type: typeProp,
    defaultType = 'paragraph',
    onTurnInto,
    onAddBelow,
    labels: blockLabels,
    gutter,
    className,
    children,
    onKeyDown,
    ...props
  },
  ref,
) {
  const sortable = useSortable();
  const [internalType, setInternalType] = useState(defaultType);
  const [menuOpen, setMenuOpen] = useState(false);
  const type = typeProp ?? internalType;
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const labels = useMemo(() => resolveLabels({ ...sortable?.labels, ...blockLabels }), [sortable?.labels, blockLabels]);
  const types = sortable?.types ?? BLOCK_TYPES;
  const index = sortable ? sortable.ids.indexOf(id) : -1;
  const total = sortable ? sortable.ids.length : 0;
  const dragging = sortable?.draggingId === id;
  const drop = sortable?.dropTarget;

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      nodeRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );

  useEffect(() => {
    if (!sortable) return;
    sortable.registerItem(id, nodeRef.current);
    return () => sortable.registerItem(id, null);
  }, [sortable, id]);

  const turnInto = useCallback(
    (nextType: string) => {
      if (nextType === type) return;
      if (typeProp === undefined) setInternalType(nextType);
      onTurnInto?.(id, nextType);
      sortable?.onTurnInto?.(id, nextType);
      const label = types.find((option) => option.id === nextType)?.label ?? nextType;
      sortable?.announce(labels.turnedInto(label));
    },
    [type, typeProp, id, onTurnInto, sortable, types, labels],
  );

  const addBelow = useCallback(() => {
    onAddBelow?.(id);
    sortable?.onAddBelow?.(id);
  }, [id, onAddBelow, sortable]);

  const moveBy = useCallback(
    (delta: number) => {
      sortable?.moveBy(id, delta);
    },
    [sortable, id],
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !sortable) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if ((event.metaKey || event.ctrlKey) && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault();
      sortable.moveBy(id, event.key === 'ArrowUp' ? -1 : 1);
    }
  };

  const context = useMemo<BlockContextValue>(
    () => ({
      id,
      type,
      index,
      total,
      dragging,
      labels,
      types,
      menuOpen,
      setMenuOpen,
      addBelow,
      turnInto,
      moveBy,
    }),
    [id, type, index, total, dragging, labels, types, menuOpen, addBelow, turnInto, moveBy],
  );

  return (
    <BlockContext.Provider value={context}>
      <div
        ref={setRef}
        id={id}
        {...props}
        data-rdk-part={markedName('rdk-block')}
        className={cx('rdk-block', className)}
        data-block-id={id}
        data-block-type={type}
        data-dragging={dragging ? '' : undefined}
        data-menu-open={menuOpen ? '' : undefined}
        role={sortable ? 'listitem' : props.role}
        aria-posinset={sortable && index >= 0 ? index + 1 : undefined}
        aria-setsize={sortable ? total : undefined}
        onKeyDown={handleKeyDown}
      >
        {drop?.id === id && drop.position === 'before' ? <BlockDropIndicator position='before' /> : null}
        {gutter ?? (
          <BlockGutter>
            <BlockAdd />
            <BlockHandle />
          </BlockGutter>
        )}
        <BlockContent>{children}</BlockContent>
        {drop?.id === id && drop.position === 'after' ? <BlockDropIndicator position='after' /> : null}
      </div>
    </BlockContext.Provider>
  );
});

export interface BlockGutterProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

const BlockGutter = forwardRef<HTMLDivElement, BlockGutterProps>(function BlockGutter(
  { className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      {...part('rdk-block__gutter', className)}
    >
      {children}
    </div>
  );
});

export interface BlockAddProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name; defaults to the Sortable labels. */
  label?: string;
}

const BlockAdd = forwardRef<HTMLButtonElement, BlockAddProps>(function BlockAdd(
  { className, label, children, onClick, ...props },
  ref,
) {
  const block = useBlock();
  if (!block) return null;
  const onActivate = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) block.addBelow();
  };
  return (
    <button
      ref={ref}
      type='button'
      {...props}
      data-rdk-part={markedName('rdk-block__add')}
      data-rdk-focus='control'
      className={cx('rdk-block__add', className)}
      aria-label={label ?? block.labels.add}
      onClick={onActivate}
    >
      {children ?? <IconPlus />}
    </button>
  );
});

export interface BlockHandleProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name; defaults to the Sortable labels. */
  label?: string;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  targetIndex: number | null;
}

const DRAG_THRESHOLD_PX = 4;

const BlockHandle = forwardRef<HTMLButtonElement, BlockHandleProps>(function BlockHandle(
  { className, label, children, onClick, onPointerDown, onKeyDown, ...props },
  ref,
) {
  const block = useBlock();
  const sortable = useSortable();
  const handleRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<DragState | null>(null);
  const listenersRef = useRef<{
    move: (event: PointerEvent) => void;
    up: (event: PointerEvent) => void;
    cancel: (event: PointerEvent) => void;
  } | null>(null);
  const sortableRef = useRef(sortable);
  useEffect(() => {
    sortableRef.current = sortable;
  }, [sortable]);

  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      handleRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
    },
    [ref],
  );

  const removeListeners = useCallback(() => {
    const listeners = listenersRef.current;
    if (!listeners) return;
    window.removeEventListener('pointermove', listeners.move);
    window.removeEventListener('pointerup', listeners.up);
    window.removeEventListener('pointercancel', listeners.cancel);
    listenersRef.current = null;
  }, []);

  useEffect(
    () => () => {
      removeListeners();
      if (dragRef.current?.dragging) sortableRef.current?.setDrag(null, null);
      dragRef.current = null;
    },
    [removeListeners],
  );

  const menuOpen = block?.menuOpen ?? false;
  const setMenuOpen = block?.setMenuOpen;
  useEffect(() => {
    if (!menuOpen || !setMenuOpen) return;
    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setMenuOpen(false);
      handleRef.current?.focus();
    };
    const onDocumentPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (handleRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      // A submenu opens in its own popover, outside the root popover's node.
      if (target instanceof Element && target.closest('[data-rdk-part="menu__popover"]')) return;
      setMenuOpen(false);
    };
    document.addEventListener('keydown', onDocumentKeyDown);
    document.addEventListener('pointerdown', onDocumentPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onDocumentKeyDown);
      document.removeEventListener('pointerdown', onDocumentPointerDown, true);
    };
  }, [menuOpen, setMenuOpen]);

  if (!block) return null;

  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!sortable || event.button !== 0) return;
    removeListeners();
    const pointerId = event.pointerId ?? 0;
    const startX = event.clientX;
    const startY = event.clientY;
    dragRef.current = { pointerId, startX, startY, dragging: false, targetIndex: null };
    suppressClickRef.current = false;

    const move = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || (moveEvent.pointerId ?? 0) !== pointerId) return;
      const dx = moveEvent.clientX - drag.startX;
      const dy = moveEvent.clientY - drag.startY;
      if (!drag.dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        drag.dragging = true;
        suppressClickRef.current = true;
        block.setMenuOpen(false);
        sortable.setDrag(block.id, null);
      }
      moveEvent.preventDefault();
      const ordered = sortable.getOrderedItems().filter((item) => item.id !== block.id);
      if (ordered.length === 0) {
        drag.targetIndex = 0;
        sortable.setDrag(block.id, null);
        return;
      }
      let insertion = 0;
      for (const item of ordered) {
        const rect = item.node.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        if (moveEvent.clientY > midpoint) insertion += 1;
      }
      const clamped = Math.max(0, Math.min(ordered.length, insertion));
      const target = clamped < ordered.length ? ordered[clamped]! : ordered[ordered.length - 1]!;
      const position: DropPosition = clamped < ordered.length ? 'before' : 'after';
      drag.targetIndex = clamped;
      sortable.setDrag(block.id, { id: target.id, position });
    };

    const finish = (upEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || (upEvent.pointerId ?? 0) !== pointerId) return;
      dragRef.current = null;
      removeListeners();
      if (drag.dragging) {
        if (drag.targetIndex !== null) sortable.moveTo(block.id, drag.targetIndex);
        sortable.setDrag(null, null);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      } else {
        suppressClickRef.current = false;
      }
    };

    const cancel = (cancelEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || (cancelEvent.pointerId ?? 0) !== pointerId) return;
      dragRef.current = null;
      removeListeners();
      sortable.setDrag(null, null);
      if (drag.dragging) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', cancel);
    listenersRef.current = { move, up: finish, cancel };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented) return;
    startDrag(event);
  };

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    block.setMenuOpen(!block.menuOpen);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if ((event.metaKey || event.ctrlKey) && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault();
      event.stopPropagation();
      block.moveBy(event.key === 'ArrowUp' ? -1 : 1);
    }
  };

  const closeMenu = () => block.setMenuOpen(false);
  const runAction = (key: string) => {
    if (key === 'move-up') {
      block.moveBy(-1);
      closeMenu();
      handleRef.current?.focus();
      return;
    }
    if (key === 'move-down') {
      block.moveBy(1);
      closeMenu();
      handleRef.current?.focus();
    }
  };
  const runTurnInto = (key: string) => {
    const prefix = 'turn-into:';
    const nextType = key.startsWith(prefix) ? key.slice(prefix.length) : key;
    block.turnInto(nextType);
    closeMenu();
    handleRef.current?.focus();
  };

  return (
    <>
      <button
        ref={setRef}
        type='button'
        {...props}
        data-rdk-part={markedName('rdk-block__handle')}
        data-rdk-focus='control'
        data-dragging={block.dragging ? '' : undefined}
        className={cx('rdk-block__handle', className)}
        aria-label={label ?? block.labels.handle}
        aria-haspopup='menu'
        aria-expanded={block.menuOpen}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {children ?? <IconDragHandle />}
      </button>
      <Menu.Popover
        ref={popoverRef as never}
        triggerRef={handleRef}
        isOpen={block.menuOpen}
        onOpenChange={block.setMenuOpen}
        isNonModal
        offset={4}
        placement='bottom start'
      >
        <Menu.Root
          autoFocus
          aria-label={block.labels.handle}
          onAction={(key) => runAction(String(key))}
        >
          <Menu.Item
            id='move-up'
            isDisabled={block.index <= 0}
            shortcut='⌘↑'
          >
            {block.labels.moveUp}
          </Menu.Item>
          <Menu.Item
            id='move-down'
            isDisabled={block.index < 0 || block.index >= block.total - 1}
            shortcut='⌘↓'
          >
            {block.labels.moveDown}
          </Menu.Item>
          <Menu.Separator />
          <Menu.Submenu>
            <Menu.Item
              id='turn-into'
              icon={<IconRefresh />}
            >
              {block.labels.turnInto}
            </Menu.Item>
            <Menu.Popover
              offset={4}
              placement='end top'
            >
              <Menu.Root
                autoFocus
                aria-label={block.labels.turnInto}
                onAction={(key) => runTurnInto(String(key))}
              >
                {block.types.map((option) => (
                  <Menu.Item
                    key={option.id}
                    id={`turn-into:${option.id}`}
                  >
                    {option.label}
                  </Menu.Item>
                ))}
              </Menu.Root>
            </Menu.Popover>
          </Menu.Submenu>
        </Menu.Root>
      </Menu.Popover>
    </>
  );
});

export interface BlockContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

const BlockContent = forwardRef<HTMLDivElement, BlockContentProps>(function BlockContent(
  { className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      {...part('rdk-block__content', className)}
    >
      {children}
    </div>
  );
});

export interface BlockDropIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  position?: DropPosition;
}

const BlockDropIndicator = forwardRef<HTMLDivElement, BlockDropIndicatorProps>(function BlockDropIndicator(
  { position = 'before', className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      data-position={position}
      aria-hidden='true'
      {...part('rdk-block__drop', className)}
    />
  );
});

export const Block = {
  Root: BlockRoot,
  Gutter: BlockGutter,
  Add: BlockAdd,
  Handle: BlockHandle,
  Content: BlockContent,
  DropIndicator: BlockDropIndicator,
};

export const Sortable = SortableRoot;
