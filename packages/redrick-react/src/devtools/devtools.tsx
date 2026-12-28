/**
 * `<RedrickDevTools/>` — the development window.
 *
 * Mount it once at the root of an app in development: it renders its children untouched and adds a launcher
 * that opens a floating panel. The panel is a `FloatingPanel` on glass with an overlay `ScrollArea`, so it
 * sits over the page without hiding what is underneath.
 *
 * The gate is here, not in the import: in a production build the component returns its children and nothing
 * else (bundlers replace `process.env.NODE_ENV`, so the branch is eliminated with the panel). `force` renders
 * it in a production build for staging, QA and the docs. The imperative helpers — `highlightParts`,
 * `outlineCustom`, `printBanner` — are explicit calls and stay ungated.
 *
 * The root carries `data-rdk-devtools-root`, which the inspector uses to leave the tool's own subtree alone;
 * `data-rdk-devtools` is the overlay element `highlightParts` owns, so it is not used here.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../lib/cx.ts';
import { FloatingPanel } from '../components/floating-panel/floating-panel.tsx';
import { ScrollArea } from '../components/scroll-area/scroll-area.tsx';
import { printBanner } from './banner.ts';
import { REDRICK_VERSION } from './version.ts';
import './devtools.css';

/** The marker the inspector leaves alone. `data-rdk-devtools` is the overlay's own attribute. */
export const DEVTOOLS_ROOT_ATTR = 'data-rdk-devtools-root';

export interface RedrickDevToolsProps {
  children?: ReactNode;
  /** Open the panel on mount. Closed by default: the launcher is the affordance. */
  defaultOpen?: boolean;
  /** Key combination that toggles the panel — `Ctrl+Shift+D` by default. */
  shortcut?: string;
  /** The prefix of the design tokens the panels read. */
  tokenPrefix?: string;
  /** Theme names for the switcher: the package cannot know which theme sheets the app loaded. */
  themes?: string[];
  /** Render in a production build too — for staging, QA and the docs. */
  force?: boolean;
  /** Keep the console watermark out when children are wrapped. */
  hideBanner?: boolean;
  className?: string;
}

/** A parsed key chord: modifiers plus one lower-case key. */
export interface ShortcutChord {
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
  key: string;
}

/** `Ctrl+Shift+D` → `{ ctrl: true, shift: true, alt: false, meta: false, key: 'd' }`. */
export function parseShortcut(shortcut: string): ShortcutChord {
  const parts = shortcut
    .split('+')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const key = parts.pop() ?? '';
  const chord: ShortcutChord = { ctrl: false, shift: false, alt: false, meta: false, key };
  for (const part of parts) {
    if (part === 'ctrl' || part === 'control') chord.ctrl = true;
    else if (part === 'shift') chord.shift = true;
    else if (part === 'alt' || part === 'option') chord.alt = true;
    else if (part === 'meta' || part === 'cmd' || part === 'command') chord.meta = true;
  }
  return chord;
}

/*
 * The literal `process.env.NODE_ENV` is what bundlers replace with the build's mode; the `typeof` guard keeps
 * an unbundled ESM page (no `process` at all) from throwing. The declaration is local because the library
 * build does not carry Node's types.
 */
declare const process: { env?: { NODE_ENV?: string } } | undefined;

const isProduction = (): boolean => {
  if (typeof process === 'undefined' || !process.env) return false;
  return process.env.NODE_ENV === 'production';
};

const TABS = [
  { id: 'tokens', label: 'Tokens', empty: 'Hover a Redrick element to read the tokens its rules use.' },
  { id: 'states', label: 'States', empty: 'Hover a Redrick element to read its state attributes.' },
  { id: 'box', label: 'Box', empty: 'Hover a Redrick element to measure its box.' },
  { id: 'a11y', label: 'A11y', empty: 'Hover a Redrick element to read its role, name and ARIA attributes.' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function RedrickDevTools({
  children,
  defaultOpen = false,
  shortcut = 'Ctrl+Shift+D',
  tokenPrefix = '--rdk-',
  themes,
  force = false,
  hideBanner = false,
  className,
}: RedrickDevToolsProps) {
  const enabled = force || !isProduction();
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState<TabId>('tokens');
  const printed = useRef(false);
  const announced = useRef(false);
  const chord = useMemo(() => parseShortcut(shortcut), [shortcut]);

  useEffect(() => {
    if (!enabled || !children || hideBanner || printed.current) return;
    printed.current = true;
    return printBanner();
  }, [enabled, children, hideBanner]);

  // One line that says the tool is here and how to open it — the launcher is a 40px disc in a corner.
  useEffect(() => {
    if (!enabled || announced.current) return;
    announced.current = true;
    // eslint-disable-next-line no-console
    console.info(
      `%cRedrick DevTools%c is mounted — press %c${shortcut}%c to toggle the inspector.`,
      'font-weight: 600; color: inherit;',
      'color: inherit;',
      'color: inherit; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      'color: inherit;',
    );
  }, [enabled, shortcut]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.ctrlKey !== chord.ctrl ||
        event.shiftKey !== chord.shift ||
        event.altKey !== chord.alt ||
        event.metaKey !== chord.meta ||
        event.key.toLowerCase() !== chord.key
      ) {
        return;
      }
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, chord]);

  const openPanel = useCallback(() => setOpen(true), []);
  const closePanel = useCallback(() => setOpen(false), []);

  if (!enabled) return <>{children}</>;

  const tab = TABS.find((entry) => entry.id === active) ?? TABS[0];

  return (
    <>
      {children}
      <div
        className={cx('rdk-devtools', className)}
        {...{ [DEVTOOLS_ROOT_ATTR]: '' }}
      >
        {open ? (
        <FloatingPanel
          className='rdk-devtools__panel'
          surface='glass'
          title={
            <span className='rdk-devtools__title'>
              Redrick DevTools
              <span className='rdk-devtools__version'>{REDRICK_VERSION}</span>
            </span>
          }
          labels={{ move: 'Move Redrick DevTools', close: 'Close Redrick DevTools' }}
          label='Redrick DevTools'
          onClose={closePanel}
        >
          <div className='rdk-devtools__stack'>
            <div className='rdk-devtools__identity'>
              <p className='rdk-devtools__empty'>Hover a Redrick element to inspect it.</p>
            </div>
            <div
              className='rdk-devtools__tabs'
              role='tablist'
              aria-label='Inspect'
            >
              {TABS.map((entry) => (
                <button
                  key={entry.id}
                  type='button'
                  role='tab'
                  id={`rdk-devtools-tab-${entry.id}`}
                  aria-selected={entry.id === active}
                  aria-controls={`rdk-devtools-pane-${entry.id}`}
                  className={cx('rdk-devtools__tab', entry.id === active && 'rdk-devtools__tab--active')}
                  onClick={() => setActive(entry.id)}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <ScrollArea
              variant='overlay'
              className='rdk-devtools__scroll'
            >
              <div
                role='tabpanel'
                id={`rdk-devtools-pane-${tab.id}`}
                aria-labelledby={`rdk-devtools-tab-${tab.id}`}
                className='rdk-devtools__pane'
                data-tab={tab.id}
                data-token-prefix={tokenPrefix}
                data-themes={themes?.join(' ')}
              >
                <p className='rdk-devtools__empty'>{tab.empty}</p>
              </div>
            </ScrollArea>
          </div>
        </FloatingPanel>
      ) : (
        <button
          type='button'
          className='rdk-devtools__launcher'
          aria-label='Open Redrick DevTools'
          aria-expanded={false}
          onClick={openPanel}
        >
          <span
            aria-hidden='true'
            className='rdk-devtools__mark'
          />
        </button>
        )}
      </div>
    </>
  );
}
