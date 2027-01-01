import {
  ListBoxItem as RACListBoxItem,
  type Key,
  type PopoverProps,
} from 'react-aria-components';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import { ListBox } from '../list-box/list-box.tsx';
import '../popover/popover.css';
import './command-menu.css';

export const COMMAND_MENU_DEFAULT_TRIGGER = '/';

export interface CommandMenuItem {
  id: string;
  label: string;
  description?: string;
  /** Extra searchable text that is not shown. */
  keywords?: string;
  /** Section heading; ungrouped items render without a heading, in item order. */
  group?: string;
  /** Decorative leading node: an icon, a glyph. */
  leading?: ReactNode;
  /** Trailing meta: a shortcut, a count. */
  meta?: ReactNode;
  /** Text inserted on Enter/Tab; defaults to `label`. */
  insert?: string;
}

export interface CommandMenuLabels {
  /** Empty-state message when the query matches nothing. */
  empty?: string;
  /** Accessible name of the listbox. */
  menu?: string;
}

export interface CommandMenuRootProps {
  items: CommandMenuItem[];
  /** The character that opens the menu. Defaults to `/`. */
  trigger?: string;
  /** Called after an item is inserted, with the item that was chosen. */
  onSelect?: (item: CommandMenuItem) => void;
  /** Overrides what replaces `trigger + query`. Defaults to `item.insert ?? item.label`. */
  getInsertText?: (item: CommandMenuItem, query: string) => string;
  /** Controlled query (the text typed after the trigger). */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: CommandMenuLabels;
  /** Override caret measurement — for a custom editor or a deterministic rect in tests. */
  getAnchorRect?: (field: HTMLElement, caret: number) => DOMRect | null;
  placement?: PopoverProps['placement'];
  offset?: number;
  className?: string;
  children?: ReactNode;
}

interface TriggerMatch {
  start: number;
  end: number;
  query: string;
}

interface EditorHandle {
  getValue: () => string;
  replaceRange: (start: number, end: number, text: string) => void;
  focus: () => void;
}

interface CommandMenuContextValue {
  trigger: string;
  items: CommandMenuItem[];
  filtered: CommandMenuItem[];
  sections: { key: string; title?: string; items: CommandMenuItem[] }[];
  query: string;
  isOpen: boolean;
  activeId: string | null;
  labels: CommandMenuLabels;
  placement: NonNullable<PopoverProps['placement']>;
  offset: number;
  anchorRect: DOMRect | null;
  anchorTick: number;
  fieldRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  setOpen: (open: boolean) => void;
  registerField: (node: HTMLInputElement | HTMLTextAreaElement | null) => void;
  registerEditor: (handle: EditorHandle | null) => void;
  syncFromField: (field: HTMLInputElement | HTMLTextAreaElement) => void;
  onFieldKeyDown: (
    event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    field: HTMLInputElement | HTMLTextAreaElement,
  ) => void;
  setActiveId: (id: string | null) => void;
  choose: (item: CommandMenuItem) => void;
}

const CommandMenuContext = createContext<CommandMenuContextValue | null>(null);
export const useCommandMenu = () => useContext(CommandMenuContext);

const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Subsequence fuzzy match with a bias for consecutive and word-start characters. Returns a score,
 * or `null` when the query is not a subsequence of the haystack.
 */
function fuzzyScore(haystack: string, needle: string): number | null {
  if (!needle) return 1;
  const h = fold(haystack);
  const n = fold(needle);
  if (!n) return 1;
  const substring = h.indexOf(n);
  if (substring !== -1) {
    return 1000 - substring + (h.startsWith(n) ? 120 : 0);
  }
  let cursor = 0;
  let score = 0;
  let streak = 0;
  for (const char of n) {
    const index = h.indexOf(char, cursor);
    if (index === -1) return null;
    if (index === cursor && streak > 0) {
      streak += 1;
      score += 4 + streak;
    } else {
      streak = 1;
      score += 1;
    }
    const previous = index > 0 ? h[index - 1] : '';
    if (!previous || /[\s\-_:/.@]/.test(previous)) score += 3;
    cursor = index + 1;
  }
  return score;
}

function itemScore(item: CommandMenuItem, needle: string): number | null {
  const candidates: Array<[string, number]> = [
    [item.label, 3],
    [item.keywords ?? '', 2],
    [item.description ?? '', 1],
  ];
  let best: number | null = null;
  for (const [text, weight] of candidates) {
    if (!text) continue;
    const score = fuzzyScore(text, needle);
    if (score === null) continue;
    const weighted = score * weight;
    if (best === null || weighted > best) best = weighted;
  }
  return best;
}

function detectTrigger(value: string, caret: number, trigger: string): TriggerMatch | null {
  if (!trigger) return null;
  const before = value.slice(0, caret);
  const start = before.lastIndexOf(trigger);
  if (start === -1) return null;
  const previous = start === 0 ? '' : value[start - 1]!;
  if (previous && !/\s/.test(previous)) return null;
  const query = value.slice(start + trigger.length, caret);
  /* A command query is one token: whitespace or a line break ends the command and closes the menu. */
  if (/[\s]/.test(query)) return null;
  return { start, end: caret, query };
}

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
  if (typeof DOMRect === 'function') return new DOMRect(left, top, width, height);
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

/**
 * The caret's viewport rectangle, measured through a hidden mirror that copies the field's type and
 * wrapping. The mirror contains the whole value with a marker span at the caret, so a wrapped line
 * lands where the browser actually paints it. Falls back to the field's own rect when there is no
 * layout engine (jsdom) or the field is not a native text control.
 */
export function getCaretRect(field: HTMLElement, caret?: number): DOMRect | null {
  const isInput = typeof HTMLInputElement !== 'undefined' && field instanceof HTMLInputElement;
  const isTextarea = typeof HTMLTextAreaElement !== 'undefined' && field instanceof HTMLTextAreaElement;
  if (!isInput && !isTextarea) return field.getBoundingClientRect();

  const control = field as HTMLInputElement | HTMLTextAreaElement;
  const doc = control.ownerDocument;
  const win = doc.defaultView;
  const fieldRect = control.getBoundingClientRect();
  const position = caret ?? control.selectionStart ?? control.value.length;

  if (!win) return fieldRect;

  const computed = win.getComputedStyle(control);
  const mirror = doc.createElement('div');
  mirror.setAttribute('aria-hidden', 'true');
  mirror.style.position = 'fixed';
  mirror.style.top = '0';
  mirror.style.left = '0';
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  mirror.style.zIndex = '-1';
  mirror.style.boxSizing = 'border-box';
  mirror.style.overflow = 'hidden';
  mirror.style.whiteSpace = isTextarea ? 'pre-wrap' : 'pre';
  mirror.style.overflowWrap = computed.overflowWrap || 'break-word';
  mirror.style.width = isTextarea ? `${control.clientWidth}px` : 'auto';
  mirror.style.height = 'auto';
  mirror.style.paddingTop = computed.paddingTop;
  mirror.style.paddingRight = computed.paddingRight;
  mirror.style.paddingBottom = computed.paddingBottom;
  mirror.style.paddingLeft = computed.paddingLeft;
  mirror.style.border = '0';
  mirror.style.fontFamily = computed.fontFamily;
  mirror.style.fontSize = computed.fontSize;
  mirror.style.fontWeight = computed.fontWeight;
  mirror.style.fontStyle = computed.fontStyle;
  mirror.style.fontVariant = computed.fontVariant;
  mirror.style.lineHeight = computed.lineHeight;
  mirror.style.letterSpacing = computed.letterSpacing;
  mirror.style.textTransform = computed.textTransform;
  mirror.style.textIndent = computed.textIndent;
  mirror.style.tabSize = computed.tabSize;

  const before = control.value.slice(0, position);
  const after = control.value.slice(position);
  mirror.append(doc.createTextNode(before));
  const marker = doc.createElement('span');
  marker.textContent = after || '\u200b';
  mirror.append(marker);
  doc.body.append(mirror);

  const markerRect = marker.getBoundingClientRect();
  const mirrorRect = mirror.getBoundingClientRect();
  doc.body.removeChild(mirror);

  const lineHeight =
    Number.parseFloat(computed.lineHeight) ||
    markerRect.height ||
    fieldRect.height ||
    16;
  const measuredLeft = markerRect.left - mirrorRect.left + fieldRect.left + control.clientLeft - control.scrollLeft;
  const measuredTop = markerRect.top - mirrorRect.top + fieldRect.top + control.clientTop - control.scrollTop;
  const hasMeasurement = markerRect.width > 0 || markerRect.height > 0 || mirrorRect.width > 0 || mirrorRect.height > 0;
  if (!hasMeasurement) {
    return fieldRect.width > 0 || fieldRect.height > 0 ? fieldRect : makeRect(0, 0, 1, lineHeight);
  }
  return makeRect(measuredLeft, measuredTop, 1, lineHeight);
}

function defaultInsertText(item: CommandMenuItem): string {
  return item.insert ?? item.label;
}

export const CommandMenuRoot = forwardRef<HTMLDivElement, CommandMenuRootProps>(function CommandMenuRoot(
  {
    items,
    trigger = COMMAND_MENU_DEFAULT_TRIGGER,
    onSelect,
    getInsertText,
    query: queryProp,
    defaultQuery = '',
    onQueryChange,
    isOpen: openProp,
    defaultOpen = false,
    onOpenChange,
    labels = {},
    getAnchorRect,
    placement = 'bottom start',
    offset = 6,
    className,
    children,
  },
  ref,
) {
  const autoId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [uncontrolledQuery, setUncontrolledQuery] = useState(defaultQuery);
  const [match, setMatch] = useState<TriggerMatch | null>(null);
  const [activeIdState, setActiveIdState] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<{ rect: DOMRect | null; tick: number }>({ rect: null, tick: 0 });

  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const editorRef = useRef<EditorHandle | null>(null);

  const isOpen = openProp ?? uncontrolledOpen;
  const query = queryProp ?? uncontrolledQuery;

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const setQuery = useCallback(
    (next: string) => {
      if (queryProp === undefined) setUncontrolledQuery(next);
      onQueryChange?.(next);
    },
    [queryProp, onQueryChange],
  );

  const registerField = useCallback((node: HTMLInputElement | HTMLTextAreaElement | null) => {
    fieldRef.current = node;
  }, []);

  const registerEditor = useCallback((handle: EditorHandle | null) => {
    editorRef.current = handle;
  }, []);

  const filtered = useMemo(() => {
    const needle = fold(query.trim());
    if (!needle) return items;
    const matched = items
      .map((item, index) => ({ item, index, score: itemScore(item, needle) }))
      .filter((entry): entry is { item: CommandMenuItem; index: number; score: number } => entry.score !== null);
    const order: string[] = [];
    for (const item of items) {
      const key = item.group ?? '';
      if (!order.includes(key)) order.push(key);
    }
    const result: CommandMenuItem[] = [];
    for (const key of order) {
      const group = matched
        .filter((entry) => (entry.item.group ?? '') === key)
        .sort((a, b) => b.score - a.score || a.index - b.index);
      for (const entry of group) result.push(entry.item);
    }
    return result;
  }, [items, query]);

  const sections = useMemo(() => {
    const groups = new Map<string, CommandMenuItem[]>();
    for (const item of filtered) {
      const key = item.group ?? '';
      const bucket = groups.get(key);
      if (bucket) bucket.push(item);
      else groups.set(key, [item]);
    }
    return [...groups].map(([key, groupItems]) => ({
      key: key || '__ungrouped',
      title: key || undefined,
      items: groupItems,
    }));
  }, [filtered]);

  const activeId =
    activeIdState && filtered.some((item) => item.id === activeIdState)
      ? activeIdState
      : (filtered[0]?.id ?? null);

  const syncFromField = useCallback(
    (field: HTMLInputElement | HTMLTextAreaElement) => {
      const caret = field.selectionStart ?? field.value.length;
      const found = detectTrigger(field.value, caret, trigger);
      if (!found) {
        setMatch(null);
        if (isOpen) setOpen(false);
        if (query !== '') setQuery('');
        return;
      }
      setMatch(found);
      if (found.query !== query) {
        setQuery(found.query);
        setActiveIdState(null);
      }
      if (!isOpen) setOpen(true);
      const rect = getAnchorRect ? getAnchorRect(field, caret) : getCaretRect(field, caret);
      const resolved = rect ?? field.getBoundingClientRect();
      setAnchor((previous) => ({ rect: resolved, tick: previous.tick + 1 }));
    },
    [trigger, getAnchorRect, setOpen, setQuery, isOpen, query],
  );

  const choose = useCallback(
    (item: CommandMenuItem) => {
      const editor = editorRef.current;
      if (!match || !editor) return;
      const text = getInsertText ? getInsertText(item, query) : defaultInsertText(item);
      editor.replaceRange(match.start, match.end, text);
      editor.focus();
      setMatch(null);
      setQuery('');
      setActiveIdState(null);
      setOpen(false);
      onSelect?.(item);
    },
    [match, query, getInsertText, onSelect, setOpen, setQuery],
  );

  const onFieldKeyDown = useCallback(
    (
      event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
      field: HTMLInputElement | HTMLTextAreaElement,
    ) => {
      if (!isOpen) return;
      if ((event.nativeEvent as { isComposing?: boolean }).isComposing) return;
      const key = event.key;

      if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setMatch(null);
        setOpen(false);
        editorRef.current?.focus();
        return;
      }

      if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (filtered.length === 0) return;
        event.preventDefault();
        const index = activeId ? filtered.findIndex((item) => item.id === activeId) : -1;
        const delta = key === 'ArrowDown' ? 1 : -1;
        const nextIndex =
          index === -1
            ? delta === 1
              ? 0
              : filtered.length - 1
            : (index + delta + filtered.length) % filtered.length;
        setActiveIdState(filtered[nextIndex]!.id);
        return;
      }

      if (key === 'Enter' || key === 'Tab') {
        if (key === 'Tab' && event.shiftKey) return;
        const active = filtered.find((item) => item.id === activeId) ?? filtered[0];
        if (!active) {
          if (key === 'Enter') setOpen(false);
          return;
        }
        event.preventDefault();
        choose(active);
        return;
      }

      if (key === 'Backspace') {
        const caret = field.selectionStart ?? field.value.length;
        if (
          match &&
          match.query === '' &&
          caret === match.end &&
          caret === match.start + trigger.length
        ) {
          event.preventDefault();
          setMatch(null);
          setOpen(false);
          return;
        }
      }
    },
    [isOpen, filtered, activeId, match, trigger, setOpen, choose],
  );

  const value = useMemo<CommandMenuContextValue>(
    () => ({
      trigger,
      items,
      filtered,
      sections,
      query,
      isOpen,
      activeId,
      labels,
      placement,
      offset,
      anchorRect: anchor.rect,
      anchorTick: anchor.tick,
      fieldRef,
      setOpen,
      registerField,
      registerEditor,
      syncFromField,
      onFieldKeyDown,
      setActiveId: setActiveIdState,
      choose,
    }),
    [
      trigger,
      items,
      filtered,
      sections,
      query,
      isOpen,
      activeId,
      labels,
      placement,
      offset,
      anchor.rect,
      anchor.tick,
      setOpen,
      registerField,
      registerEditor,
      syncFromField,
      onFieldKeyDown,
      choose,
    ],
  );

  return (
    <CommandMenuContext.Provider value={value}>
      <div
        ref={ref}
        id={`rdk-command-menu-${autoId}`}
        data-rdk-part={markedName('rdk-command-menu')}
        className={cx('rdk-command-menu', className)}
      >
        {children}
      </div>
    </CommandMenuContext.Provider>
  );
});

export interface CommandMenuEditorProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'defaultValue' | 'onChange' | 'onKeyDown' | 'onKeyUp' | 'onClick' | 'onFocus'
  > {
  /** Render a textarea (default) instead of a single-line input. */
  multiline?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export const CommandMenuEditor = forwardRef<HTMLInputElement | HTMLTextAreaElement, CommandMenuEditorProps>(
  function CommandMenuEditor(
    {
      multiline = true,
      value: valueProp,
      defaultValue = '',
      onValueChange,
      onKeyDown,
      rows = 3,
      className,
      autoFocus,
      ...props
    },
    forwardedRef,
  ) {
    const menu = useCommandMenu();
    const registerField = menu?.registerField;
    const registerEditor = menu?.registerEditor;
    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
    const value = valueProp ?? uncontrolled;
    const valueRef = useRef(value);
    const controlledRef = useRef(valueProp !== undefined);
    const onValueChangeRef = useRef(onValueChange);
    const pendingCaret = useRef<number | null>(null);
    const pendingValue = useRef<string | null>(null);

    useEffect(() => {
      valueRef.current = value;
      controlledRef.current = valueProp !== undefined;
      onValueChangeRef.current = onValueChange;
    }, [value, valueProp, onValueChange]);

    const setNode = useCallback(
      (node: HTMLInputElement | HTMLTextAreaElement | null) => {
        inputRef.current = node;
        registerField?.(node);
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLInputElement | HTMLTextAreaElement | null>).current = node;
      },
      [registerField, forwardedRef],
    );

    const getValue = useCallback(() => inputRef.current?.value ?? valueRef.current, []);
    const focus = useCallback(() => inputRef.current?.focus(), []);
    const replaceRange = useCallback((start: number, end: number, text: string) => {
      const node = inputRef.current;
      const current = node ? node.value : valueRef.current;
      const next = current.slice(0, start) + text + current.slice(end);
      pendingCaret.current = start + text.length;
      pendingValue.current = next;
      if (!controlledRef.current) setUncontrolled(next);
      onValueChangeRef.current?.(next);
    }, []);

    useEffect(() => {
      if (!registerEditor) return;
      registerEditor({ getValue, replaceRange, focus });
      return () => registerEditor(null);
    }, [registerEditor, getValue, replaceRange, focus]);

    useLayoutEffect(() => {
      const caret = pendingCaret.current;
      const expected = pendingValue.current;
      const node = inputRef.current;
      if (caret === null || expected === null || !node) return;
      if (node.value !== expected) return;
      node.setSelectionRange(caret, caret);
      pendingCaret.current = null;
      pendingValue.current = null;
    });

    if (!menu) return null;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.currentTarget.value;
      if (!controlledRef.current) setUncontrolled(next);
      onValueChangeRef.current?.(next);
      menu.syncFromField(event.currentTarget);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      menu.onFieldKeyDown(event, event.currentTarget);
      onKeyDown?.(event);
    };

    const handleKeyUp = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        menu.syncFromField(event.currentTarget);
      }
    };

    const handleClick = (event: React.MouseEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      menu.syncFromField(event.currentTarget);
    };

    const handleFocus = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const node = event.currentTarget;
      if (
        autoFocus &&
        node.value.length > 0 &&
        node.selectionStart === 0 &&
        node.selectionEnd === 0
      ) {
        node.setSelectionRange(node.value.length, node.value.length);
      }
      menu.syncFromField(node);
    };

    const shared = {
      ...props,
      ref: setNode,
      value,
      'data-rdk-part': markedName('rdk-command-menu__editor'),
      'data-rdk-focus': 'control',
      className: cx('rdk-command-menu__editor', className),
      autoFocus,
      onChange: handleChange,
      onKeyDown: handleKeyDown,
      onKeyUp: handleKeyUp,
      onClick: handleClick,
      onFocus: handleFocus,
    };

    if (multiline) {
      return (
        <textarea
          {...(shared as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          rows={rows}
        />
      );
    }
    return (
      <input
        {...(shared as InputHTMLAttributes<HTMLInputElement>)}
        type={(props as { type?: string }).type ?? 'text'}
      />
    );
  },
);

export const CommandMenuPopover = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function CommandMenuPopover({ className, children, ...props }, ref) {
    const menu = useCommandMenu();
    if (!menu) return null;
    return (
      <RPopover.Root
        ref={ref}
        triggerRef={menu.fieldRef}
        isOpen={menu.isOpen}
        onOpenChange={menu.setOpen}
        isNonModal
        placement={menu.placement}
        offset={menu.offset + (menu.anchorTick % 2) * 0.0001}
        shouldFlip
        getTargetRect={() =>
          menu.anchorRect ?? menu.fieldRef.current?.getBoundingClientRect() ?? null
        }
        data-rdk-part={markedName('rdk-command-menu__popover')}
        className={cx('rdk-command-menu__popover', className)}
        {...props}
      >
        {children}
      </RPopover.Root>
    );
  },
);

export const CommandMenuEmpty = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function CommandMenuEmpty({ className, children, ...props }, ref) {
    const menu = useCommandMenu();
    return (
      <div
        ref={ref}
        {...part('rdk-command-menu__empty')}
        className={cx('rdk-command-menu__empty', className)}
        {...props}
      >
        {children ?? menu?.labels.empty ?? 'No commands'}
      </div>
    );
  },
);

export const CommandMenuList = forwardRef<HTMLDivElement, { className?: string }>(function CommandMenuList(
  { className },
  ref,
) {
  const menu = useCommandMenu();
  if (!menu) return null;
  const selected = menu.activeId ? [menu.activeId] : [];
  return (
    <ListBox.Root
      ref={ref}
      aria-label={menu.labels.menu ?? 'Commands'}
      selectionMode='single'
      selectedKeys={selected as Iterable<Key>}
      renderEmptyState={() => <CommandMenuEmpty />}
      data-rdk-part={markedName('rdk-command-menu__list')}
      className={cx('rdk-command-menu__list', className)}
    >
      {menu.sections.map((section) => (
        <ListBox.Section key={section.key}>
          {section.title ? <ListBox.SectionHeader>{section.title}</ListBox.SectionHeader> : null}
          {section.items.map((item) => (
            <RACListBoxItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              onAction={() => menu.choose(item)}
              data-rdk-part={markedName('rdk-command-menu__item')}
              data-rdk-focus='control'
              className={({ isSelected }) =>
                cx('rdk-command-menu__item', isSelected && 'is-selected')
              }
            >
              {({ isSelected }) => (
                <>
                  {item.leading ? (
                    <span
                      {...part('rdk-command-menu__leading')}
                      aria-hidden='true'
                    >
                      {item.leading}
                    </span>
                  ) : null}
                  <span {...part('rdk-command-menu__content')}>
                    <span {...part('rdk-command-menu__label')}>{item.label}</span>
                    {item.description ? (
                      <span {...part('rdk-command-menu__description')}>{item.description}</span>
                    ) : null}
                  </span>
                  {item.meta ? <span {...part('rdk-command-menu__meta')}>{item.meta}</span> : null}
                  {isSelected ? (
                    <span
                      {...part('rdk-command-menu__tick')}
                      aria-hidden='true'
                    >
                      ↵
                    </span>
                  ) : null}
                </>
              )}
            </RACListBoxItem>
          ))}
        </ListBox.Section>
      ))}
    </ListBox.Root>
  );
});

export const CommandMenu = {
  Root: CommandMenuRoot,
  Editor: CommandMenuEditor,
  Popover: CommandMenuPopover,
  List: CommandMenuList,
  Empty: CommandMenuEmpty,
};
