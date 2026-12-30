/**
 * `<RedrickDevTools/>` — the development window.
 *
 * Mount it once at the root of an app in development: it renders its children untouched and adds a launcher that
 * opens a floating inspector. Hovering a Redrick component highlights it; a click pins the selection; the panel
 * reads its tokens, overrides, states, box and accessibility.
 *
 * The gate is here, not in the import: in a production build the component returns its children and nothing else
 * unless `force` is set or the address carries `?rdkDevTools=1`. Bundlers replace `process.env.NODE_ENV`, so the
 * branch is eliminated with the panel. The imperative helpers — `highlightParts`, `outlineCustom`, `printBanner`
 * — are explicit calls and stay ungated.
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
import { Badge } from '../components/badge/badge.tsx';
import { Button } from '../components/button/button.tsx';
import { Keyboard } from '../components/keyboard/keyboard.tsx';
import { Table } from '../components/table/table.tsx';
import { Tile } from '../components/tile/tile.tsx';
import { ProgressBar } from '../components/progress-bar/progress-bar.tsx';
import { Status } from '../components/status/status.tsx';
import { Tabs } from '../components/tabs/tabs.tsx';
import { printBanner } from './banner.ts';
import { REDRICK_VERSION } from './version.ts';
import {
  DEFAULT_SHORTCUT,
  alignmentScore,
  componentLabel,
  contrastLevel,
  devToolsParamOn,
  inspectTarget,
  isMacPlatform,
  matchesShortcut,
  parseShortcut,
  readA11yRows,
  readBoxRows,
  readStateRows,
  readTokenRows,
  setDevToolsParam,
  shortcutKeys,
  tagLabel,
  type AlignmentScore,
  type ContrastResult,
  type ShortcutKeys,
  type TokenRow,
} from './inspect.ts';

export { parseShortcut } from './inspect.ts';
export type ShortcutChord = ShortcutKeys;
import './devtools.css';

/** The marker the inspector leaves alone. `data-rdk-devtools` is the overlay's own attribute. */
export const DEVTOOLS_ROOT_ATTR = 'data-rdk-devtools-root';

export interface RedrickDevToolsProps {
  children?: ReactNode;
  /** Open the panel on mount. Closed by default: the launcher is the affordance. */
  defaultOpen?: boolean;
  /** Key combination that toggles the inspector — `Ctrl+Alt+Shift+D` by default. */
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

type TabId = 'tokens' | 'states' | 'a11y' | 'box';

const TABS: { id: TabId; label: string }[] = [
  { id: 'tokens', label: 'Tokens' },
  { id: 'states', label: 'States' },
  { id: 'a11y', label: 'A11y' },
  { id: 'box', label: 'Box' },
];

/** The axe-core rules the A11y tab runs on the selected element. */
const A11Y_RULES = [
  'color-contrast',
  'aria-allowed-attr',
  'aria-required-attr',
  'aria-valid-attr',
  'aria-valid-attr-value',
  'aria-roles',
  'aria-input-field-name',
  'aria-toggle-field-name',
  'button-name',
  'label',
  'link-name',
  'select-name',
  'image-alt',
  'form-field-multiple-labels',
  'aria-hidden-focus',
];

const URL_PARAM = 'rdkDevTools';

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

const CheckIcon = () => (
  <svg viewBox='0 0 12 12' width='12' height='12' aria-hidden='true'>
    <circle cx='6' cy='6' r='5.2' fill='none' stroke='currentColor' strokeWidth='1.2' />
    <path
      d='M3.6 6.1 5.3 7.8 8.4 4.4'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.3'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

const WarnIcon = () => (
  <svg viewBox='0 0 12 12' width='12' height='12' aria-hidden='true'>
    <path d='M6 1.4 11 10.4H1L6 1.4Z' fill='none' stroke='currentColor' strokeWidth='1.2' strokeLinejoin='round' />
    <path d='M6 4.6v2.6M6 8.9v.1' stroke='currentColor' strokeWidth='1.2' strokeLinecap='round' />
  </svg>
);

const PinIcon = () => (
  <svg className='rdk-devtools__pin' viewBox='0 0 12 12' width='11' height='11' aria-label='pinned' role='img'>
    <path d='M4.1 1.6h3.8l-.5 3 1.6 1.6v.8H6.7V11H5.3V7H3v-.8l1.6-1.6-.5-3Z' fill='currentColor' />
  </svg>
);

interface Inspection {
  component: string;
  tag: string;
  tokens: TokenRow[];
  score: AlignmentScore;
}

interface AxeRuleResult {
  id: string;
  nodes: { element: Element; any?: { data?: { contrastRatio?: number } }[] }[];
}

async function runContrast(element: Element): Promise<ContrastResult> {
  const style = getComputedStyle(element);
  const fontSize = parseFloat(style.fontSize || '0') || 0;
  const bold = parseInt(style.fontWeight || '400', 10) >= 700;
  try {
    const module = await import('axe-core');
    const axe = (module as unknown as { default?: typeof module }).default ?? module;
    const results = await axe.run(element, {
      runOnly: { type: 'rule', values: A11Y_RULES },
    });
    const buckets: [keyof typeof results, 'pass' | 'fail' | 'na'][] = [
      ['passes', 'pass'],
      ['violations', 'fail'],
      ['incomplete', 'na'],
    ];
    for (const [bucket, kind] of buckets) {
      const rule = (results[bucket] as unknown as AxeRuleResult[]).find((entry) => entry.id === 'color-contrast');
      if (!rule) continue;
      const node = rule.nodes.find((entry) => entry.element === element) ?? rule.nodes[0];
      const data = node?.any?.[0]?.data;
      const ratio = typeof data?.contrastRatio === 'number' ? data.contrastRatio : null;
      if (kind === 'na' || ratio == null) return { ratio: null, level: 'N/A', tone: 'neutral', fontSize };
      return { ratio, ...contrastLevel(ratio, fontSize, bold), fontSize };
    }
    return { ratio: null, level: 'N/A', tone: 'neutral', fontSize };
  } catch {
    return { ratio: null, level: 'N/A', tone: 'neutral', fontSize };
  }
}

export function RedrickDevTools({
  children,
  defaultOpen = false,
  shortcut = DEFAULT_SHORTCUT,
  tokenPrefix = '--rdk-',
  themes: _themes,
  force = false,
  hideBanner = false,
  className,
}: RedrickDevToolsProps) {
  const production = isProduction();
  const urlWanted = typeof window !== 'undefined' && devToolsParamOn(window.location.search, URL_PARAM);
  const enabled = force || !production || urlWanted;
  const [open, setOpen] = useState(defaultOpen || (production && !force && urlWanted));
  const [active, setActive] = useState<TabId>('tokens');
  const [hovered, setHovered] = useState<Element | null>(null);
  const [pinned, setPinned] = useState<Element | null>(null);
  const [_frame, setFrame] = useState(0);
  const [contrastState, setContrastState] = useState<{ element: Element; result: ContrastResult } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const printed = useRef(false);
  const announced = useRef(false);
  const mac = useMemo(() => isMacPlatform(), []);
  const chord = useMemo(() => parseShortcut(shortcut), [shortcut]);
  const target = pinned ?? hovered;

  const setOpenWithUrl = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next) {
        setPinned(null);
        setHovered(null);
      }
      if (production && !force && typeof window !== 'undefined') {
        window.history.replaceState(window.history.state, '', setDevToolsParam(next, window.location.href, URL_PARAM));
      }
    },
    [production, force],
  );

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

  // Shortcut toggles the panel. Escape releases the pin, or closes the panel when nothing is pinned.
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, chord, mac)) {
        event.preventDefault();
        setOpenWithUrl(!open);
        return;
      }
      if (event.key === 'Escape' && open) {
        if (pinned) {
          setPinned(null);
          setHovered(null);
        } else {
          setOpenWithUrl(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, chord, mac, open, pinned, setOpenWithUrl]);

  // Production: a navigation that drops the parameter while the tool is on gets it back.
  useEffect(() => {
    if (!enabled || !production || force || !open) return;
    const onPopState = () => {
      if (!devToolsParamOn(window.location.search, URL_PARAM)) {
        window.history.replaceState(
          window.history.state,
          '',
          setDevToolsParam(true, window.location.href, URL_PARAM),
        );
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [enabled, production, force, open]);

  // Hover: the closest marked part, unless the pointer is over the devtools itself or a pin holds the selection.
  useEffect(() => {
    if (!enabled || !open || pinned) return;
    const onMove = (event: PointerEvent) => {
      const node = event.target instanceof Element ? inspectTarget(event.target) : null;
      if (!node || rootRef.current?.contains(node)) return;
      setHovered((current) => (current === node ? current : node));
    };
    const onLeave = () => setHovered(null);
    document.addEventListener('pointermove', onMove, { capture: true, passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove, { capture: true });
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, open, pinned]);

  // While inspecting, a page click only selects (and pins) — it never presses the button or follows the link.
  useEffect(() => {
    if (!enabled || !open) return;
    const onClick = (event: MouseEvent) => {
      const node = event.target instanceof Element ? event.target : null;
      if (node && rootRef.current?.contains(node)) return;
      event.preventDefault();
      event.stopPropagation();
      const marked = node ? inspectTarget(node) : null;
      if (marked) {
        setPinned(marked);
        setHovered(marked);
      }
    };
    /*
     * Presses start on pointerdown in react-aria: a Select trigger opens its popover there, before any click. So the
     * press itself is swallowed outside the panel; the click below still selects and pins.
     */
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target instanceof Element ? event.target : null;
      if (node && rootRef.current?.contains(node)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;
      const node = event.target instanceof Element ? event.target : null;
      if (node && rootRef.current?.contains(node)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener('pointerdown', onPointerDown, { capture: true });
    document.addEventListener('click', onClick, { capture: true });
    document.addEventListener('keydown', onKeyDown, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
      document.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, [enabled, open]);

  // The overlay follows the target through scroll and resize: the rect is read on render, a scroll bumps a tick.
  useEffect(() => {
    if (!target) return;
    const update = () => setFrame((current) => current + 1);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [target]);

  // Contrast and accessibility run through axe-core on the selected element only, loaded when the tool is on.
  useEffect(() => {
    if (!open || !target) return;
    let cancelled = false;
    runContrast(target).then((result) => {
      if (!cancelled) setContrastState({ element: target, result });
    });
    return () => {
      cancelled = true;
    };
  }, [open, target]);

  const inspection = useMemo<Inspection | null>(() => {
    if (!target) return null;
    const tokens = readTokenRows(target, tokenPrefix);
    return {
      component: componentLabel(target),
      tag: tagLabel(target),
      tokens,
      score: alignmentScore(tokens),
    };
  }, [target, tokenPrefix]);

  if (!enabled) return <>{children}</>;

  const rect = open && target ? target.getBoundingClientRect() : null;
  const contrast = contrastState && contrastState.element === target ? contrastState.result : null;
  const states = target ? readStateRows(target) : [];
  const box = target ? readBoxRows(target, tokenPrefix) : [];
  const a11y = target ? readA11yRows(target, contrast) : [];
  const counts: Record<TabId, number> = {
    tokens: inspection?.tokens.length ?? 0,
    states: states.length,
    a11y: a11y.length,
    box: box.length,
  };
  const keys = shortcutKeys(shortcut, mac);

  return (
    <>
      {children}
      <div
        ref={rootRef}
        className={cx('rdk-devtools', className)}
        {...{ [DEVTOOLS_ROOT_ATTR]: '' }}
      >
        {open ? (
          <>
            {rect && target && (
              <div
                className='rdk-devtools__overlay'
                style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
              >
                <span className='rdk-devtools__ring' aria-hidden='true' />
                <span className='rdk-devtools__tag' aria-hidden='true'>
                  {inspection?.component ? `<${inspection.component}>` : ''}
                </span>
              </div>
            )}
            <FloatingPanel
              className='rdk-devtools__panel'
              surface='glass'
              title={
                <span className='rdk-devtools__title'>
                  <span className='rdk-devtools__curl' aria-hidden='true' />
                  <span className='rdk-devtools__wordmark'>
                    <span className='rdk-devtools__red'>Red</span>
                    <span className='rdk-devtools__rick'>rick</span>
                  </span>
                  DevTools
                  <span className='rdk-devtools__version'>{REDRICK_VERSION}</span>
                </span>
              }
              labels={{ move: 'Move Redrick DevTools', close: 'Close Redrick DevTools' }}
              label='Redrick DevTools'
              onClose={() => setOpenWithUrl(false)}
            >
              <div className='rdk-devtools__stack'>
                <Tile
                  className='rdk-devtools__identity'
                  title={
                    inspection ? (
                      <span className='rdk-devtools__identity-main'>
                        <span className='rdk-devtools__eyebrow'>Element</span>
                        <span className='rdk-devtools__component'>
                          &lt;{inspection.component}&gt;
                          {pinned && <PinIcon />}
                        </span>
                      </span>
                    ) : (
                      <span className='rdk-devtools__empty'>Hover a Redrick element to inspect it.</span>
                    )
                  }
                  description={inspection ? <span className='rdk-devtools__tagline'>{inspection.tag}</span> : undefined}
                />
                {inspection ? (
                  <div className='rdk-devtools__meta'>
                    <Status
                      className='rdk-devtools__status'
                      data-tone-match={inspection.score.overridden > 0 ? inspection.score.tone : 'success'}
                      tone={inspection.score.overridden > 0 ? inspection.score.tone : 'success'}
                      size='md'
                      pulse
                    >
                      {inspection.score.overridden > 0
                        ? `${inspection.score.overridden} override${inspection.score.overridden === 1 ? '' : 's'}`
                        : 'Standard component'}
                    </Status>
                    <p className='rdk-devtools__note rdk-devtools__note--meta'>
                      <span
                        className='rdk-devtools__note-count'
                        data-tone={inspection.score.tone}
                      >
                        {inspection.score.percent}%
                      </span>{' '}
                      aligned —{' '}
                      {inspection.score.overridden} of {inspection.score.total} values set outside the system.
                    </p>
                  </div>
                ) : (
                  <div
                    className='rdk-devtools__meta rdk-devtools__meta--empty'
                    aria-hidden='true'
                  />
                )}
                {inspection ? (
                  <ProgressBar
                    className='rdk-devtools__distance'
                    aria-label='Alignment with the design system'
                    value={inspection.score.percent}
                    tone={inspection.score.tone}
                    size='sm'
                  />
                ) : (
                  /* Keeps the fourth grid row (and the 4px / 8px rhythm) when nothing is hovered. */
                  <div
                    className='rdk-devtools__distance rdk-devtools__distance--empty'
                    aria-hidden='true'
                  />
                )}
                <Tile
                  className='rdk-devtools__tabs-tile'
                  title={<span className='rdk-devtools__sr'>Inspect</span>}
                >
                  <Tabs.Root
                    className='rdk-devtools__tabs'
                    selectedKey={active}
                    onSelectionChange={(key) => setActive(key as TabId)}
                    size='md'
                  >
                    <Tabs.List aria-label='Inspect'>
                      {TABS.map((entry) => (
                        <Tabs.Tab
                          key={entry.id}
                          id={entry.id}
                        >
                          <span className='rdk-devtools__tab-label'>
                            {entry.label}
                            {inspection && (
                              <Badge
                                tone='neutral'
                                emphasis='subtle'
                                size='xs'
                              >
                                {counts[entry.id]}
                              </Badge>
                            )}
                          </span>
                        </Tabs.Tab>
                      ))}
                    </Tabs.List>
                    <Tabs.Panel
                      id={active}
                      className='rdk-devtools__pane'
                      data-tab={active}
                    >
                  {!inspection ? (
                    <p className='rdk-devtools__empty'>
                      Hover a Redrick element to read the tokens its rules use.
                    </p>
                  ) : active === 'tokens' ? (
                    <>
                      <div className='rdk-devtools__tablewrap'>
                        <Table.Root
                          maxHeight='100%'
                          aria-label='Tokens'
                          className='rdk-devtools__table'
                        >
                          <Table.Header>
                            <Table.Column className='rdk-devtools__col-status'>
                              <span className='rdk-devtools__sr'>Status</span>
                            </Table.Column>
                            <Table.Column isRowHeader>Property</Table.Column>
                            <Table.Column>Token / Value</Table.Column>
                            <Table.Column className='rdk-devtools__col-source'>Source</Table.Column>
                          </Table.Header>
                          <Table.Body>
                            {inspection.tokens.map((row) => (
                              <Table.Row
                                key={row.property}
                                id={row.property}
                              >
                                <Table.Cell>
                                  <span className={row.ok ? 'rdk-devtools__ok' : 'rdk-devtools__warn'}>
                                    {row.ok ? <CheckIcon /> : <WarnIcon />}
                                  </span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__prop'>{row.property}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__stackcell'>
                                    <span className='rdk-devtools__token'>{row.token}</span>
                                    <span className='rdk-devtools__value'>{row.value}</span>
                                  </span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__source'>
                                    {row.source === 'default' ? (
                                      <span className='rdk-devtools__muted'>default</span>
                                    ) : (
                                      <span className='rdk-devtools__origin'>{row.source}</span>
                                    )}
                                  </span>
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table.Root>
                      </div>
                    </>
                  ) : active === 'states' ? (
                    <>
                      <div className='rdk-devtools__tablewrap'>
                        <Table.Root
                          maxHeight='100%'
                          aria-label='States'
                          className='rdk-devtools__table'
                        >
                          <Table.Header>
                            <Table.Column className='rdk-devtools__col-status'>
                              <span className='rdk-devtools__sr'>On</span>
                            </Table.Column>
                            <Table.Column isRowHeader>Attribute</Table.Column>
                            <Table.Column>Value</Table.Column>
                            <Table.Column className='rdk-devtools__col-source'>On</Table.Column>
                          </Table.Header>
                          <Table.Body>
                            {states.map((row) => (
                              <Table.Row
                                key={`${row.on}-${row.attribute}`}
                                id={`${row.on}-${row.attribute}`}
                              >
                                <Table.Cell>
                                  <span className={row.ok ? 'rdk-devtools__ok' : 'rdk-devtools__muted'}>
                                    {row.ok ? <CheckIcon /> : '·'}
                                  </span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__prop'>{row.attribute}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__value'>{row.value}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__token'>{row.on}</span>
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table.Root>
                      </div>
                    </>
                  ) : active === 'a11y' ? (
                    <>
                      <div className='rdk-devtools__tablewrap'>
                        <Table.Root
                          maxHeight='100%'
                          aria-label='Accessibility'
                          className='rdk-devtools__table'
                        >
                          <Table.Header>
                            <Table.Column className='rdk-devtools__col-status'>
                              <span className='rdk-devtools__sr'>Result</span>
                            </Table.Column>
                            <Table.Column isRowHeader>Check</Table.Column>
                            <Table.Column>Value</Table.Column>
                            <Table.Column className='rdk-devtools__col-source'>Result</Table.Column>
                          </Table.Header>
                          <Table.Body>
                            {a11y.map((row) => (
                              <Table.Row
                                key={row.check}
                                id={row.check}
                              >
                                <Table.Cell>
                                  <span className={row.tone === 'danger' ? 'rdk-devtools__warn' : 'rdk-devtools__ok'}>
                                    {row.tone === 'danger' ? <WarnIcon /> : <CheckIcon />}
                                  </span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__prop'>{row.check}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__value'>{row.value}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__source'>
                                    {row.result === 'pass' ? (
                                      <span className='rdk-devtools__muted'>pass</span>
                                    ) : row.result === '—' ? (
                                      <span className='rdk-devtools__muted'>—</span>
                                    ) : (
                                      <Badge
                                        tone={row.tone === 'neutral' ? 'neutral' : row.tone}
                                        emphasis='outline'
                                        size='xs'
                                      >
                                        {row.result}
                                      </Badge>
                                    )}
                                  </span>
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table.Root>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className='rdk-devtools__tablewrap'>
                        <Table.Root
                          maxHeight='100%'
                          aria-label='Box'
                          className='rdk-devtools__table'
                        >
                          <Table.Header>
                            <Table.Column className='rdk-devtools__col-status'>
                              <span className='rdk-devtools__sr'>Measure</span>
                            </Table.Column>
                            <Table.Column isRowHeader>Measure</Table.Column>
                            <Table.Column>Value</Table.Column>
                            <Table.Column className='rdk-devtools__col-source'>Token</Table.Column>
                          </Table.Header>
                          <Table.Body>
                            {box.map((row) => (
                              <Table.Row
                                key={row.measure}
                                id={row.measure}
                              >
                                <Table.Cell>
                                  <span className='rdk-devtools__muted'>·</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__prop'>{row.measure}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__value'>{row.value}</span>
                                </Table.Cell>
                                <Table.Cell>
                                  <span className='rdk-devtools__token'>{row.token}</span>
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table.Root>
                      </div>
                    </>
                  )}
                    </Tabs.Panel>
                  </Tabs.Root>
                </Tile>
                {inspection && active !== 'tokens' ? (
                  <p className='rdk-devtools__note rdk-devtools__note--outside'>
                    {active === 'states' ? (
                      <>
                        <code>data-*</code> and <code>aria-*</code> attributes on the part and its root.
                      </>
                    ) : active === 'a11y' ? (
                      <>
                        axe-core, {A11Y_RULES.length} rules on this element. Contrast on the computed fill and ink;
                        gradients and images report <code>N/A</code>.
                      </>
                    ) : (
                      'Measured on the rendered box.'
                    )}
                  </p>
                ) : null}
              </div>
              <footer className='rdk-devtools__foot'>
                <span className='rdk-devtools__foot-group'>
                  <Keyboard size='sm'>Esc</Keyboard> releases the pin
                </span>
                <span className='rdk-devtools__foot-dot' />
                <span className='rdk-devtools__foot-group'>
                  {keys.map((key) => (
                    <Keyboard size='sm' key={key}>
                      {key}
                    </Keyboard>
                  ))}{' '}
                  toggles
                </span>
                {pinned && (
                  <Button
                    className='rdk-devtools__release'
                    size='xs'
                    tone='accent'
                    emphasis='solid'
                    onPress={() => {
                      setPinned(null);
                      setHovered(null);
                    }}
                  >
                    Release
                  </Button>
                )}
              </footer>
            </FloatingPanel>
          </>
        ) : (
          <button
            type='button'
            className='rdk-devtools__launcher'
            aria-label='Open Redrick DevTools'
            aria-expanded={false}
            onClick={() => setOpenWithUrl(true)}
          >
            <span aria-hidden='true' className='rdk-devtools__mark' />
          </button>
        )}
      </div>
    </>
  );
}
