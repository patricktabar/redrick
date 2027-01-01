import { Dialog as RACDialog } from 'react-aria-components';
import { X } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { BREAKPOINTS, useMediaQuery } from '../../lib/breakpoints.ts';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { useResizableSeparator, type ResizableSeparatorHandleProps } from '../../lib/resizable.ts';
import { Button } from '../button/button.tsx';
import { Dialog } from '../dialog/dialog.tsx';
import { Icon } from '../icon/icon.tsx';
import { Page } from '../page/page.tsx';
import { Sheet } from '../sheet/sheet.tsx';
import { ToggleButton } from '../toggle-button/toggle-button.tsx';
import './side-peek.css';

export const SIDE_PEEK_MODES = ['side', 'center', 'full'] as const;
export type SidePeekMode = (typeof SIDE_PEEK_MODES)[number];

export interface SidePeekLabels {
  /** Visible label and accessible name of the side-peek mode button. */
  side: string;
  /** Visible label and accessible name of the center-peek mode button. */
  center: string;
  /** Visible label and accessible name of the full-page mode button. */
  full: string;
  /** Accessible name of the close button. */
  close: string;
  /** Accessible name of the resize separator. */
  resize: string;
  /** Accessible name of the mode-switch group. */
  modeGroup: string;
}

const DEFAULT_LABELS: SidePeekLabels = {
  side: 'Side peek',
  center: 'Center peek',
  full: 'Full page',
  close: 'Close side peek',
  resize: 'Resize side peek',
  modeGroup: 'Side peek layout',
};

export type SidePeekContent = ReactNode | ((context: SidePeekContextValue) => ReactNode);

export interface SidePeekContextValue {
  isOpen: boolean;
  mode: SidePeekMode;
  activeItem: string | null;
  width: number;
  labels: SidePeekLabels;
  titleId: string;
  setOpen: (open: boolean) => void;
  setMode: (mode: SidePeekMode) => void;
  setActiveItem: (itemKey: string | null) => void;
  /** Open the peek for an item, remembering the element that triggered it for focus restore. */
  openItem: (itemKey: string | null | undefined, trigger: HTMLElement | null) => void;
  contentRef: React.RefObject<HTMLDivElement | null>;
  resizerProps: ResizableSeparatorHandleProps;
}

const SidePeekContext = createContext<SidePeekContextValue | null>(null);

export function useSidePeek(): SidePeekContextValue | null {
  return useContext(SidePeekContext);
}

export interface SidePeekRootProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  mode?: SidePeekMode;
  defaultMode?: SidePeekMode;
  onModeChange?: (mode: SidePeekMode) => void;
  /** The active item id. Preserved across mode switches; the content can read it through `useSidePeek`. */
  activeItem?: string | null;
  defaultActiveItem?: string | null;
  onActiveItemChange?: (itemKey: string | null) => void;
  /** Side-peek width as a percentage of the viewport. Uncontrolled with `defaultWidth`. */
  width?: number;
  defaultWidth?: number;
  onWidthChange?: (width: number) => void;
  min?: number;
  max?: number;
  labels?: Partial<SidePeekLabels>;
  /** Below this viewport width side and center fall back to a modal Sheet; full stays a Page. */
  narrowBelow?: number;
}

/**
 * A non-modal, resizable right-side peek over the current view with a side / center / full mode switch.
 *
 * Side peek is a plain `role="dialog"` without focus containment: the list behind stays clickable and Tab can
 * leave the panel. Escape closes it and returns focus to the triggering item; an outside pointer down does not
 * close it (choosing another row is how you browse). Center peek is the modal Dialog; full page is the Page
 * shell. Below 768px side and center collapse to the modal Sheet and full stays a Page.
 */
const SidePeekRoot = forwardRef<HTMLDivElement, SidePeekRootProps>(function SidePeekRoot(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    mode: modeProp,
    defaultMode = 'side',
    onModeChange,
    activeItem: activeItemProp,
    defaultActiveItem = null,
    onActiveItemChange,
    width: widthProp,
    defaultWidth = 36,
    onWidthChange,
    min = 24,
    max = 72,
    labels,
    narrowBelow = BREAKPOINTS.medium,
    className,
    children,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const titleId = `rdk-side-peek-${autoId.replace(/[^a-zA-Z0-9_-]/g, '')}-title`;
  const mergedLabels: SidePeekLabels = { ...DEFAULT_LABELS, ...labels };
  const isNarrow = useMediaQuery(`(max-width: ${narrowBelow - 1}px)`);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = openProp ?? uncontrolledOpen;
  const [uncontrolledMode, setUncontrolledMode] = useState<SidePeekMode>(defaultMode);
  const mode = modeProp ?? uncontrolledMode;
  const [uncontrolledItem, setUncontrolledItem] = useState<string | null>(defaultActiveItem);
  const activeItem = activeItemProp !== undefined ? activeItemProp : uncontrolledItem;

  const contentRef = useRef<HTMLDivElement | null>(null);
  const scrollByItem = useRef(new Map<string, number>());
  const triggerRef = useRef<HTMLElement | null>(null);
  const fallbackTriggerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(isOpen);

  const measureViewportWidth = useCallback((clientX: number) => {
    const viewport = typeof window === 'undefined' ? 1 : window.innerWidth || 1;
    const root = typeof document === 'undefined' ? null : document.body ?? document.documentElement;
    const rtl = root ? getComputedStyle(root).direction === 'rtl' : false;
    return rtl ? (clientX / viewport) * 100 : ((viewport - clientX) / viewport) * 100;
  }, []);

  const { value: width, handleProps: resizerProps } = useResizableSeparator({
    value: widthProp,
    defaultValue: defaultWidth,
    onValueChange: onWidthChange,
    min,
    max,
    label: mergedLabels.resize,
    growOn: 'left',
    measure: measureViewportWidth,
  });

  const saveScroll = useCallback(() => {
    const node = contentRef.current;
    if (!node) return;
    scrollByItem.current.set(activeItem ?? '__default__', node.scrollTop);
  }, [activeItem]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (next === isOpen) return;
      if (next) {
        const active =
          typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null);
        if (active && active !== document.body) fallbackTriggerRef.current = active;
      } else {
        saveScroll();
      }
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isOpen, openProp, onOpenChange, saveScroll],
  );

  const setMode = useCallback(
    (next: SidePeekMode) => {
      if (next === mode) return;
      saveScroll();
      if (modeProp === undefined) setUncontrolledMode(next);
      onModeChange?.(next);
    },
    [mode, modeProp, onModeChange, saveScroll],
  );

  const setActiveItem = useCallback(
    (next: string | null) => {
      if (next === activeItem) return;
      saveScroll();
      if (activeItemProp === undefined) setUncontrolledItem(next);
      onActiveItemChange?.(next);
    },
    [activeItem, activeItemProp, onActiveItemChange, saveScroll],
  );

  const openItem = useCallback(
    (itemKey: string | null | undefined, trigger: HTMLElement | null) => {
      if (trigger) triggerRef.current = trigger;
      if (itemKey !== undefined) setActiveItem(itemKey);
      if (!isOpen) setOpen(true);
    },
    [isOpen, setActiveItem, setOpen],
  );

  // Restore the content scroll position for the active item after a mode or item change remounts the body.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const node = contentRef.current;
    if (!node) return;
    node.scrollTop = scrollByItem.current.get(activeItem ?? '__default__') ?? 0;
  }, [isOpen, mode, activeItem, isNarrow]);

  // Focus returns to the triggering item once the peek has closed (and the surface has unmounted).
  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      const target = triggerRef.current ?? fallbackTriggerRef.current;
      if (target && target.isConnected) target.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  // The non-modal side peek owns Escape (it has no Modal around it) and deliberately ignores outside clicks.
  const sideSurface = isOpen && !isNarrow && mode === 'side';
  useEffect(() => {
    if (!sideSurface) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sideSurface, setOpen]);

  const contextValue: SidePeekContextValue = {
    isOpen,
    mode,
    activeItem,
    width,
    labels: mergedLabels,
    titleId,
    setOpen,
    setMode,
    setActiveItem,
    openItem,
    contentRef,
    resizerProps,
  };

  return (
    <SidePeekContext.Provider value={contextValue}>
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-side-peek')}
        className={cx('rdk-side-peek', className)}
        {...props}
      >
        {children}
      </div>
    </SidePeekContext.Provider>
  );
});

export interface SidePeekTriggerProps extends Omit<React.ComponentProps<typeof Button>, 'onPress'> {
  /** The item this trigger opens. Preserved as the active item across mode switches. */
  itemKey?: string | null;
  onPress?: React.ComponentProps<typeof Button>['onPress'];
}

const SidePeekTrigger = forwardRef<HTMLButtonElement, SidePeekTriggerProps>(function SidePeekTrigger(
  { itemKey, onPress, className, children, ...props },
  ref,
) {
  const context = useSidePeek();
  const nodeRef = useRef<HTMLButtonElement | null>(null);
  return (
    <Button
      ref={(node) => {
        nodeRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      aria-haspopup='dialog'
      aria-expanded={context ? context.isOpen && context.activeItem === (itemKey ?? null) : undefined}
      data-rdk-part={markedName('rdk-side-peek__trigger')}
      className={(renderProps) =>
        cx(
          'rdk-side-peek__trigger',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
      onPress={(event) => {
        onPress?.(event);
        context?.openItem(itemKey, nodeRef.current);
      }}
    >
      {children}
    </Button>
  );
});

export interface SidePeekModeSwitchProps extends HTMLAttributes<HTMLDivElement> {
  labels?: Partial<Pick<SidePeekLabels, 'side' | 'center' | 'full' | 'modeGroup'>>;
}

const SidePeekModeSwitch = forwardRef<HTMLDivElement, SidePeekModeSwitchProps>(function SidePeekModeSwitch(
  { labels, className, ...props },
  ref,
) {
  const context = useSidePeek();
  if (!context) return null;
  const merged = { ...context.labels, ...labels };
  return (
    <div
      ref={ref}
      {...part('rdk-side-peek__mode-switch', className)}
      role='group'
      aria-label={merged.modeGroup}
      {...props}
    >
      {SIDE_PEEK_MODES.map((value) => (
        <ToggleButton
          key={value}
          size='sm'
          emphasis='ghost'
          tone='neutral'
          isSelected={context.mode === value}
          onPress={() => context.setMode(value)}
          {...part('rdk-side-peek__mode-option')}
          data-mode={value}
        >
          {merged[value]}
        </ToggleButton>
      ))}
    </div>
  );
});

export interface SidePeekPanelProps {
  title: SidePeekContent;
  description?: SidePeekContent;
  actions?: SidePeekContent;
  children?: SidePeekContent;
  showModeSwitch?: boolean;
  showClose?: boolean;
  /** Overrides the accessible name derived from the header title. */
  label?: string;
  className?: string;
}

interface PanelChromeProps {
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
  showModeSwitch: boolean;
  showClose: boolean;
  labels: SidePeekLabels;
  titleId: string;
  close: () => void;
}

function PanelActions({ actions, showModeSwitch, showClose, labels, close }: Omit<PanelChromeProps, 'title' | 'description' | 'titleId'>) {
  return (
    <>
      {actions}
      {showModeSwitch ? <SidePeekModeSwitch /> : null}
      {showClose ? (
        <Button
          isIconOnly
          size='sm'
          emphasis='ghost'
          tone='neutral'
          aria-label={labels.close}
          onPress={close}
          {...part('rdk-side-peek__close')}
        >
          <Icon size='sm'>
            <X />
          </Icon>
        </Button>
      ) : null}
    </>
  );
}

function PanelHeader({
  title,
  description,
  actions,
  showModeSwitch,
  showClose,
  labels,
  titleId,
  close,
}: PanelChromeProps) {
  return (
    <div
      {...part('rdk-side-peek__header')}
      className='rdk-side-peek__header'
    >
      <div {...part('rdk-side-peek__heading')}>
        <h2
          {...part('rdk-side-peek__title')}
          id={titleId}
        >
          {title}
        </h2>
        {description ? <p {...part('rdk-side-peek__description')}>{description}</p> : null}
      </div>
      <div {...part('rdk-side-peek__actions')}>
        <PanelActions
          actions={actions}
          showModeSwitch={showModeSwitch}
          showClose={showClose}
          labels={labels}
          close={close}
        />
      </div>
    </div>
  );
}

function resolveContent(node: SidePeekContent, context: SidePeekContextValue): ReactNode {
  return typeof node === 'function' ? node(context) : node;
}

const SidePeekPanel = forwardRef<HTMLDivElement, SidePeekPanelProps>(function SidePeekPanel(
  {
    title: titleProp,
    description: descriptionProp,
    actions: actionsProp,
    children: childrenProp,
    showModeSwitch = true,
    showClose = true,
    label,
    className,
  },
  ref,
) {
  const context = useSidePeek();
  const isNarrow = useMediaQuery(`(max-width: ${BREAKPOINTS.medium - 1}px)`);
  if (!context) throw new Error('SidePeek.Panel must be rendered inside SidePeek.Root');
  if (!context.isOpen) return null;

  const { mode, activeItem, labels, titleId, contentRef, setOpen, resizerProps } = context;
  const title = resolveContent(titleProp, context);
  const description = resolveContent(descriptionProp, context);
  const actions = resolveContent(actionsProp, context);
  const body = resolveContent(childrenProp, context);
  const itemAttr = activeItem ?? undefined;
  const header = (
    <PanelHeader
      title={title}
      description={description}
      actions={actions}
      showModeSwitch={showModeSwitch}
      showClose={showClose}
      labels={labels}
      titleId={titleId}
      close={() => setOpen(false)}
    />
  );
  const content = (className?: string) => (
    <div
      ref={contentRef}
      {...part('rdk-side-peek__content', className)}
      data-item-key={itemAttr}
    >
      {body}
    </div>
  );

  if (mode === 'full') {
    if (typeof document === 'undefined') return null;
    return createPortal(
      <div
        ref={contentRef}
        {...part('rdk-side-peek__page-surface')}
        data-mode='full'
        data-item-key={itemAttr}
      >
        <Page.Root
          width='full'
          className={cx('rdk-side-peek__page', className)}
          data-mode='full'
          data-item-key={itemAttr}
        >
          <Page.Header
            title={title}
            description={description || undefined}
            actions={
              <PanelActions
                actions={actions}
                showModeSwitch={showModeSwitch}
                showClose={showClose}
                labels={labels}
                close={() => setOpen(false)}
              />
            }
          />
          <Page.Content className='rdk-side-peek__page-content'>{body}</Page.Content>
        </Page.Root>
      </div>,
      document.body,
    );
  }

  if (isNarrow) {
    return (
      <Sheet.Overlay
        isOpen
        onOpenChange={(open) => setOpen(open)}
        isDismissable
        side='right'
        className='rdk-side-peek__sheet-overlay'
        data-mode='sheet'
      >
        <Sheet.Panel
          className={cx('rdk-side-peek__panel rdk-side-peek__panel--sheet', className)}
          aria-labelledby={label ? undefined : titleId}
          aria-label={label}
          data-mode='sheet'
          data-item-key={itemAttr}
        >
          {header}
          {content()}
        </Sheet.Panel>
      </Sheet.Overlay>
    );
  }

  if (mode === 'center') {
    return (
      <Dialog.Overlay
        isOpen
        onOpenChange={(open) => setOpen(open)}
        isDismissable
        className='rdk-side-peek__dialog-overlay'
        data-mode='center'
      >
        <Dialog.Panel
          ref={ref}
          hideCloseButton
          size='lg'
          className={cx('rdk-side-peek__panel rdk-side-peek__panel--center', className)}
          aria-labelledby={label ? undefined : titleId}
          aria-label={label}
          data-mode='center'
          data-item-key={itemAttr}
        >
          {header}
          {content()}
        </Dialog.Panel>
      </Dialog.Overlay>
    );
  }

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div
      {...part('rdk-side-peek__side')}
      data-mode='side'
      data-item-key={itemAttr}
      style={{ '--rdk-side-peek-width': `${context.width}%` } as CSSProperties}
    >
      <div
        {...part('rdk-side-peek__resizer')}
        data-rdk-focus='control'
        {...resizerProps}
      />
      <RACDialog
        ref={(node) => {
          if (node) node.setAttribute('aria-modal', 'false');
          if (typeof ref === 'function') ref(node as HTMLDivElement | null);
          else if (ref) ref.current = node as HTMLDivElement | null;
        }}
        className={cx('rdk-side-peek__panel rdk-side-peek__panel--side', className)}
        data-rdk-part={markedName('rdk-side-peek__panel')}
        data-mode='side'
        data-item-key={itemAttr}
        aria-labelledby={label ? undefined : titleId}
        aria-label={label}
      >
        {header}
        {content()}
      </RACDialog>
    </div>,
    document.body,
  );
});

export const SidePeek = {
  Root: SidePeekRoot,
  Trigger: SidePeekTrigger,
  Panel: SidePeekPanel,
  ModeSwitch: SidePeekModeSwitch,
};
