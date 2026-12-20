import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import './app-shell.css';

/**
 * The inline size at which the shell hands navigation over to a sheet. It is a property of the shell,
 * not of the viewport: the same shell in a split pane is narrow at 900px of pane, and the `@container`
 * block in `app-shell.css` reads the same number. Change both together — the test beside this family
 * reads the stylesheet and fails if the two drift.
 */
export const APP_SHELL_NARROW_AT = 720;

interface AppShellContextValue {
  /** True when the shell's own inline size is below `APP_SHELL_NARROW_AT`. */
  narrow: boolean;
}

/**
 * Absent by default, so a `Sidebar` rendered outside a shell is a plain rail at any width. The
 * provider is not part of the public API: a shell is how an app says "this is the frame".
 */
const AppShellContext = createContext<AppShellContextValue>({ narrow: false });

export const useAppShellContext = (): AppShellContextValue => useContext(AppShellContext);

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const setRef =
  (local: { current: HTMLDivElement | null }, ref: Ref<HTMLDivElement> | undefined) =>
  (node: HTMLDivElement | null) => {
    local.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

/**
 * The frame: a column for navigation, a row for the header, and everything else for the page.
 *
 * The grid is sized by its contents — the sidebar owns its own width, so collapsing is a decision the
 * sidebar makes, and the shell never needs to know it. What the shell does own is the breakpoint: it
 * measures itself, not the window, so the frame behaves the same embedded in a pane as it does full
 * bleed.
 */
const Root = forwardRef<HTMLDivElement, AppShellProps>(function AppShellRoot({ className, children, ...props }, ref) {
  const local = useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = useState(false);

  useLayoutEffect(() => {
    const node = local.current;
    if (!node) return;
    const measure = () => {
      const width = node.getBoundingClientRect().width;
      // No layout information yet (server render, a hidden tree, jsdom): no opinion, stay wide.
      // The observer reports the real size as soon as the element is laid out.
      if (width > 0) setNarrow(width < APP_SHELL_NARROW_AT);
    };
    // Measure before the first paint the effect runs in front of; the observer then covers resizes.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const assignRef = useCallback((node: HTMLDivElement | null) => setRef(local, ref)(node), [ref]);

  return (
    <AppShellContext.Provider value={{ narrow }}>
      <div
        ref={assignRef}
        data-rdk-part={markedName('rdk-app-shell')}
        className={cx('rdk-app-shell', className)}
        data-narrow={narrow ? 'true' : undefined}
        {...props}
      >
        {children}
      </div>
    </AppShellContext.Provider>
  );
});

const Header = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AppShellHeader(
  { className, ...props },
  ref,
) {
  return (
    <header
      ref={ref}
      data-rdk-part={markedName('rdk-app-shell__header')}
      className={cx('rdk-app-shell__header', className)}
      {...props}
    />
  );
});

const Content = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AppShellContent(
  { className, ...props },
  ref,
) {
  return (
    <main
      ref={ref}
      data-rdk-part={markedName('rdk-app-shell__content')}
      className={cx('rdk-app-shell__content', className)}
      {...props}
    />
  );
});

export const AppShell = { Root, Header, Content };
