import { useEffect, useMemo, useReducer, useState } from 'react';
import { ChevronDown, Copy, Download, ExternalLink, Link2, Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import { SegmentedControl } from '@patricktabar/redrick-react/segmented-control';
import { Select } from '@patricktabar/redrick-react/select';
import { Slider } from '@patricktabar/redrick-react/slider';
import { ColorPicker } from '@patricktabar/redrick-react/color-picker';
import { I18nProvider, type Key } from 'react-aria-components';
import { Toast, showPromiseToast } from '@patricktabar/redrick-react/toast';
import { Text } from '@patricktabar/redrick-react/typography';
import wordmark from '../../../brand/wordmark/redrick-wordmark.svg';
import {
  bindGroup,
  buildTheme,
  FONT_CHOICES,
  groupFamily,
  initialState,
  ownTint,
  PRESETS,
  ROLE_FACE_CHOICES,
  ROLE_GROUPS,
  stackFor,
  TYPE_PAIRINGS,
  type StudioState,
} from './theme.ts';
import { byTokenOrder } from './token-order';
import { DashboardPage } from './pages/dashboard.tsx';
import { SettingsPage } from './pages/settings.tsx';
import { IconsTab } from './icons-tab.tsx';
import { GalleryTab } from './gallery.tsx';
import { PagePreview, TypeSpecimen } from './preview.tsx';
import { decodeState, encodeState } from './share.ts';
import { studioToasts } from './toasts.ts';
import './studio.css';

type Tab = 'page' | 'components' | 'icons' | 'type' | 'tokens' | 'css';
type Viewport = 'full' | 'tablet' | 'mobile';
type DemoPage = 'console' | 'dashboard' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'page', label: 'Page' },
  { id: 'components', label: 'Components' },
  { id: 'icons', label: 'Icons' },
  { id: 'type', label: 'Type' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'css', label: 'CSS' },
];

/** The three screens a consumer actually builds, so a token is judged on a product page. */
const PAGES: { id: DemoPage; label: string }[] = [
  { id: 'console', label: 'Console' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'settings', label: 'Settings' },
];

/** Long enough to see the skeleton breathe, short enough not to be a joke. */
const LOADING_MS = 1600;

const HEX = /^#[0-9a-f]{6}$/i;

/** md is the ladder step most surfaces use, so the inspector reports its resolved size. */
const CONTROL_MD = 40;
const RADIUS_MD = 8;
const BODY_MD = 16;

function Group({
  title,
  aside,
  description,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className='ins__group'>
      <header className='ins__group-head'>
        <h2 className='ins__group-title'>{title}</h2>
        {aside}
      </header>
      {description ? <p className='ins__hint'>{description}</p> : null}
      {children}
    </section>
  );
}

/**
 * A colour is one decision, so it is one row: swatch, hex, and the role it plays. The hex is a real
 * field rather than a text input because pasting a token value should be an error, not a `NaN` ramp.
 */
function Colour({
  label,
  role,
  value,
  onChange,
}: {
  label: string;
  role: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const valid = HEX.test(value);
  return (
    <div className='ins__colour'>
      <div className='ins__colour-head'>
        <span className='ins__colour-label'>{label}</span>
        <span className='ins__colour-role'>{role}</span>
      </div>
      {/*
        The seed is a colour someone has to name, so it gets the real picker rather than a native
        `<input type="color">`: the same panel a consumer sees, with the field, the readouts and the
        format control. What the generator moves is the twelve derived steps — never this value.
      */}
      <div className='ins__colour-field'>
        <ColorPicker.Root
          value={valid ? value : '#000000'}
          onChange={(next) => onChange(next.toString('hex').toLowerCase())}
          aria-label={`${label} colour`}
        >
          <ColorPicker.Trigger>
            <ColorPicker.Swatch />
            <span>{valid ? value.toUpperCase() : 'Invalid'}</span>
          </ColorPicker.Trigger>
          <ColorPicker.Popover>
            <ColorPicker.Group>
              <ColorPicker.Area
                colorSpace='hsb'
                xChannel='saturation'
                yChannel='brightness'
              >
                <ColorPicker.Thumb />
              </ColorPicker.Area>
              <ColorPicker.Slider
                colorSpace='hsb'
                channel='hue'
                aria-label='Hue'
              >
                <ColorPicker.SliderTrack>
                  <ColorPicker.Thumb />
                </ColorPicker.SliderTrack>
              </ColorPicker.Slider>
            </ColorPicker.Group>
            <ColorPicker.Group>
              <ColorPicker.Field>
                <ColorPicker.FieldInput />
              </ColorPicker.Field>
              <ColorPicker.Readouts>
                <ColorPicker.Value />
                <ColorPicker.Contrast />
              </ColorPicker.Readouts>
            </ColorPicker.Group>
          </ColorPicker.Popover>
        </ColorPicker.Root>
      </div>
    </div>
  );
}

function Scale({
  label,
  value,
  min,
  max,
  step,
  resolved,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  resolved: string;
  onChange: (value: number) => void;
}) {
  return (
    <Slider.Root
      value={value}
      onChange={(next) => onChange(Array.isArray(next) ? next[0]! : next)}
      minValue={min}
      maxValue={max}
      step={step}
      aria-label={label}
    >
      <div className='ins__scale-head'>
        <Slider.Label>{label}</Slider.Label>
        <span className='ins__scale-value'>
          {value.toFixed(2)} <span className='ins__scale-resolved'>{resolved}</span>
        </span>
      </div>
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>
  );
}

function Tokens({ tokens }: { tokens: Record<string, string> }) {
  const entries = Object.entries(tokens).sort(byTokenOrder);
  return (
    <div className='tokens'>
      <table className='tokens__table'>
        <thead>
          <tr>
            <th scope='col'>Token</th>
            <th scope='col'>Value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([name, value]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>
                <span
                  className='tokens__swatch'
                  style={value.startsWith('#') || value.startsWith('color-mix') ? { background: value } : undefined}
                />
                <code>{value}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CONSOLE_URL = 'http://localhost:3001';

/**
 * Every change is a step you can take back. A theme is a session of small decisions — a seed, then a
 * scheme, then a scale — and the one you regret is always two sliders ago.
 */
type History = { past: StudioState[]; present: StudioState; future: StudioState[] };
type HistoryAction = { type: 'set'; value: StudioState } | { type: 'undo' } | { type: 'redo' };

const HISTORY_LIMIT = 60;

function historyReducer(history: History, action: HistoryAction): History {
  switch (action.type) {
    case 'set': {
      if (JSON.stringify(action.value) === JSON.stringify(history.present)) return history;
      return { past: [...history.past, history.present].slice(-HISTORY_LIMIT), present: action.value, future: [] };
    }
    case 'undo': {
      const previous = history.past[history.past.length - 1];
      if (previous === undefined) return history;
      return {
        past: history.past.slice(0, -1),
        present: previous,
        future: [history.present, ...history.future].slice(0, HISTORY_LIMIT),
      };
    }
    case 'redo': {
      const [next, ...rest] = history.future;
      if (next === undefined) return history;
      return { past: [...history.past, history.present].slice(-HISTORY_LIMIT), present: next, future: rest };
    }
  }
}

export function ThemeStudio() {
  // A shared link opens the studio with the theme already applied; a bad link falls back to the default.
  const [history, dispatch] = useReducer(historyReducer, undefined, () => ({
    past: [],
    present: decodeState(window.location.hash) ?? initialState,
    future: [],
  }));
  const state = history.present;
  const [tab, setTab] = useState<Tab>('page');
  const [page, setPage] = useState<DemoPage>('console');
  const [viewport, setViewport] = useState<Viewport>('full');
  const [panel, setPanel] = useState(false);
  const [shared, setShared] = useState<'idle' | 'copied'>('idle');
  const [loading, setLoading] = useState(false);
  const theme = useMemo(() => buildTheme(state), [state]);

  /*
   * The loading demo is one timer and one promise: the pages draw skeletons for a realistic interval, the
   * toast says the work is in flight, and both resolve together. It lives here rather than in a page so
   * switching pages mid-load does not leave a pending toast nobody will ever close.
   */
  useEffect(() => {
    if (!loading) return;
    let settle!: () => void;
    const promise = new Promise<void>((resolve) => {
      settle = resolve;
    });
    const timer = window.setTimeout(() => {
      setLoading(false);
      settle();
    }, LOADING_MS);

    void showPromiseToast(studioToasts, promise, {
      loading: { title: 'Refreshing the project', description: 'Deploys, metrics and activity' },
      success: () => ({ title: 'Project refreshed', description: '4 deploys · 3 queued', tone: 'success' }),
      error: () => ({ title: 'Refresh failed', tone: 'danger' }),
    });

    return () => window.clearTimeout(timer);
  }, [loading]);

  const set =
    <K extends keyof StudioState>(key: K) =>
    (value: StudioState[K]) =>
      dispatch({
        type: 'set',
        value: {
          ...state,
          // Choosing the accent by hand is a statement that no family's pointer applies any more;
          // keeping the alias would silently ignore the new colour. Every other control — the scheme
          // included — leaves the pointer where the family put it.
          ...(key === 'accent' ? { accentAlias: undefined } : {}),
          [key]: value,
        },
      });

  const applyPreset = (patch: Partial<StudioState>) =>
    // A preset that does not carry a pointer clears the current one, or graphite's alias would follow
    // the next family the person picks. A chosen support colour and a per-role family are cleared for the
    // same reason: they were statements about the family they were picked for, not about the palette or
    // the type system the person has just chosen.
    dispatch({
      type: 'set',
      value: { ...state, accentAlias: undefined, support: undefined, roles: {}, ...patch },
    });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;
      event.preventDefault();
      dispatch({ type: event.shiftKey ? 'redo' : 'undo' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /** Puts the decision in the address bar and on the clipboard, so a theme can be judged by someone else. */
  const share = () => {
    const url = encodeState(state, window.location.href);
    window.history.replaceState(null, '', url);
    void navigator.clipboard?.writeText(url).catch(() => undefined);
    setShared('copied');
    window.setTimeout(() => setShared('idle'), 1600);
  };

  /**
   * The console runs on :3001 (the studio owns :3000). The theme travels in the URL hash as
   * base64 CSS, so the console can preview an unsaved theme without a server or a rebuild.
   */
  const openInConsole = () => {
    const bytes = new TextEncoder().encode(theme.css);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const payload = btoa(binary);
    window.open(`${CONSOLE_URL}/#theme=${payload}`, '_blank', 'noopener');
  };

  const download = () => {
    const blob = new Blob([theme.css], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `redrick-${state.scheme}-${state.neutral.slice(1)}-${state.accent.slice(1)}.css`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const failing = theme.audit.failures.length;

  return (
    <div className='studio'>
      {/* The stage renders one scheme; the pair is what Copy CSS and Download hand over. */}
      <style dangerouslySetInnerHTML={{ __html: theme.preview }} />

      <header className='topbar'>
        <div className='topbar__brand'>
          <div>
            <Text
              size='title-sm'
              as='strong'>
              <span className='topbar__word'>
                <img
                  className='topbar__wordmark'
                  src={wordmark}
                  alt='Redrick'
                />
                <span className='topbar__word-ink'>Studio</span>
              </span>
            </Text>
            <p className='topbar__sub'>
              Change a seed in More settings — every ramp re-derives in OKLCH and the audit re-runs live. Export only
              when AA holds.
            </p>
          </div>
        </div>

        <div className='topbar__middle'>
          <button
            type='button'
            className={failing === 0 ? 'pill pill--ok' : 'pill pill--fail'}
            aria-controls='audit'
            onClick={() => {
              const audit = document.getElementById('audit');
              audit?.scrollIntoView({ block: 'nearest' });
              audit?.focus({ preventScroll: true });
            }}
          >
            {failing === 0
              ? `${theme.audit.pairs.length} pairs · all pass AA`
              : `${failing} ${failing === 1 ? 'pair fails' : 'pairs fail'} AA · ${theme.audit.failures[0]?.label ?? ''}`}
          </button>
          <p
            id='export-gate'
            className='visually-hidden'
          >
            {theme.ok
              ? 'Exports are enabled: every contrast pair passes AA.'
              : `Exports are disabled until every pair passes AA. ${failing} ${failing === 1 ? 'pair fails' : 'pairs fail'}.`}
          </p>
          <Badge
            tone='neutral'
            size='xs'
          >
            {state.sans} · {state.serif}
          </Badge>
        </div>

        <div className='topbar__actions'>
          <Button
            emphasis='ghost'
            size='sm'
            isDisabled={history.past.length === 0}
            aria-label='Undo'
            startIcon={<Undo2 size={14} />}
            onPress={() => dispatch({ type: 'undo' })}
          >
            Undo
          </Button>
          <Button
            emphasis='ghost'
            size='sm'
            isDisabled={history.future.length === 0}
            aria-label='Redo'
            startIcon={<Redo2 size={14} />}
            onPress={() => dispatch({ type: 'redo' })}
          >
            Redo
          </Button>
          <Button
            emphasis='ghost'
            size='sm'
            startIcon={<Link2 size={14} />}
            onPress={share}
          >
            {shared === 'copied' ? 'Link copied' : 'Copy link'}
          </Button>
          <Button
            emphasis='ghost'
            size='sm'
            startIcon={<Copy size={14} />}
            isDisabled={!theme.ok}
            aria-describedby='export-gate'
            onPress={() => {
              void navigator.clipboard?.writeText(theme.css);
            }}
          >
            Copy CSS
          </Button>
          <Button
            emphasis='outline'
            size='sm'
            startIcon={<Download size={14} />}
            isDisabled={!theme.ok}
            aria-describedby='export-gate'
            onPress={download}
          >
            Download
          </Button>
          <Button
            size='sm'
            startIcon={<ExternalLink size={14} />}
            isDisabled={!theme.ok}
            onPress={openInConsole}
          >
            Open demo app ↗
          </Button>
        </div>
      </header>

      <div className='studio__body'>
        <div className='rail'>
          <div className='rail__row'>
            <div
              className='rail__families'
              role='group'
              aria-label='Family'
            >
              {PRESETS.filter((preset) => preset.state.accent !== undefined).map((preset) => {
                const accent = preset.state.accent ?? state.accent;
                const neutral = preset.state.neutral ?? state.neutral;
                const active = state.accent === accent && state.neutral === neutral;
                return (
                  <button
                    key={preset.id}
                    type='button'
                    className='rail__chip'
                    data-active={active || undefined}
                    aria-pressed={active}
                    onClick={() => applyPreset(preset.state)}
                  >
                    <span
                      className='rail__dot'
                      style={{ background: accent, boxShadow: `0 0 0 2px ${neutral}` }}
                      aria-hidden='true'
                    />
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <Button
              emphasis='ghost'
              size='sm'
              className='rail__more'
              aria-expanded={panel}
              aria-controls='theme-panel'
              endIcon={
                <ChevronDown
                  size={14}
                  className='rail__chevron'
                />
              }
              onPress={() => setPanel((open) => !open)}
            >
              {panel ? 'Less settings' : 'More settings'}
            </Button>



          </div>

        </div>

        {panel ? (
          <div
            id='theme-panel'
            className='theme-panel'
            role='region'
            aria-label='Theme controls'
          >
            <div className='theme-panel__grid'>
          <div className='theme-panel__column'>
          <Group title='Brand'>
            <Colour
              label='Neutral'
              role='surfaces, text, borders'
              value={state.neutral}
              onChange={set('neutral')}
            />
            <Colour
              label='Accent'
              role={state.accentAlias ? `alias of neutral.${state.accentAlias} — the text ink` : 'primary actions, focus'}
              value={state.accent}
              onChange={set('accent')}
            />
            {/*
              * The label role sits under the accent because that is what it is derived from: the accent's hue rotated
              * 40° on the warm side. Showing the derived value — and letting it be overridden — is the only way to see
              * the second voice on a theme nobody has shipped yet; the contrast panel below audits it at 4.5:1.
              */}
            <Colour
              label='Support'
              role={
                state.support === undefined
                  ? `derived from the accent — currently ${theme.tokens['color.support.10'] ?? '—'}`
                  : 'chosen — group headings and eyebrows'
              }
              value={state.support ?? theme.tokens['color.support.10'] ?? state.accent}
              onChange={set('support')}
            />
          </Group>

          <Group
            title='Shape and scale'
            aside={
              <Button
                emphasis='ghost'
                size='sm'
                startIcon={<RotateCcw size={13} />}
                onPress={() => applyPreset({ scale: 1, radiusScale: 1, fontScale: 1, neutralChroma: ownTint(state), inkTint: 25 })}
              >
                Reset
              </Button>
            }
          >
            <Scale
              label='Tint'
              value={state.neutralChroma}
              min={0}
              max={1}
              step={0.05}
              resolved={`${Math.round(state.neutralChroma * 100)}% cast`}
              onChange={set('neutralChroma')}
            />
            <Scale
              label='Ink'
              value={state.inkTint}
              min={0}
              max={40}
              step={5}
              resolved={state.inkTint === 0 ? 'neutral ink' : `${state.inkTint}% accent`}
              onChange={set('inkTint')}
            />
            <Scale
              label='Density'
              value={state.scale}
              min={0.75}
              max={1.5}
              step={0.125}
              resolved={`md control ${Math.round(CONTROL_MD * state.scale)}px`}
              onChange={set('scale')}
            />
            <Scale
              label='Radius'
              value={state.radiusScale}
              min={0}
              max={2}
              step={0.25}
              resolved={`md corner ${Math.round(RADIUS_MD * state.radiusScale)}px`}
              onChange={set('radiusScale')}
            />
            <Scale
              label='Type scale'
              value={state.fontScale}
              min={0.8}
              max={1.4}
              step={0.05}
              resolved={`body ${(BODY_MD * state.fontScale).toFixed(1)}px`}
              onChange={set('fontScale')}
            />
          </Group>

          </div>

          <Group title='Status'>
            <Colour
              label='Success'
              role='healthy, ready, saved'
              value={state.success}
              onChange={set('success')}
            />
            <Colour
              label='Warning'
              role='degraded, pending'
              value={state.warning}
              onChange={set('warning')}
            />
            <Colour
              label='Danger'
              role='failed, destructive'
              value={state.danger}
              onChange={set('danger')}
            />
            <Colour
              label='Info'
              role='neutral notice, context'
              value={state.info}
              onChange={set('info')}
            />
          </Group>


          <Group title='Typefaces'>
            {(['sans', 'serif', 'mono'] as const).map((role) => (
              <Select.Root
                key={role}
                selectedKey={state[role]}
                onSelectionChange={(key) => set(role)(String(key))}
                size='sm'
              >
                <Select.Label className='ins__select-label'>
                  {role === 'sans' ? 'Sans · body and controls' : role === 'serif' ? 'Serif · display and headline' : 'Mono · identifiers'}
                </Select.Label>
                <Select.Trigger>
                  <Select.Value />
                </Select.Trigger>
                <Select.Popover>
                  <Select.List>
                    {FONT_CHOICES[role].map((family) => (
                      <Select.Item
                        key={family}
                        id={family}
                        textValue={family}
                      >
                        {/* The option is the face, not a word about it: two identical labels cannot be compared. */}
                        <span
                          className='ins__face'
                          style={{ fontFamily: stackFor(family, role) }}
                        >
                          {family}
                        </span>
                      </Select.Item>
                    ))}
                  </Select.List>
                </Select.Popover>
              </Select.Root>
            ))}
            <p className='ins__hint'>
              Named families ship with the package. The system entries use whatever the machine has, which
              is the point of having them.
            </p>
          </Group>

          <Group
            title='Families per role'
            description='A role may carry its own stack. Display and body are different reading tasks — a masthead and a paragraph can want two different serifs — and a role that says nothing keeps the three slots above.'
            aside={
              <Button
                emphasis='ghost'
                size='sm'
                isDisabled={Object.keys(state.roles).length === 0}
                startIcon={<RotateCcw size={13} />}
                onPress={() => set('roles')({})}
              >
                Clear
              </Button>
            }
          >
            {ROLE_GROUPS.map((group) => {
              const bound = groupFamily(state.roles, group);
              const choices = ROLE_FACE_CHOICES[group.id];
              const match = bound === undefined ? undefined : choices.find((choice) => choice.stack === bound);
              const selectedKey = bound === undefined ? 'default' : (match?.id ?? 'custom');
              return (
                <Select.Root
                  key={group.id}
                  selectedKey={selectedKey}
                  onSelectionChange={(key: Key | null) => {
                    if (key === null) return;
                    const id = String(key);
                    if (id === 'default') set('roles')(bindGroup(state.roles, group, undefined));
                    else {
                      const choice = choices.find((candidate) => candidate.id === id);
                      if (choice) set('roles')(bindGroup(state.roles, group, choice.stack));
                    }
                  }}
                  size='sm'
                >
                  <Select.Label className='ins__select-label'>
                    {group.label} · {group.roles.join(', ')}
                  </Select.Label>
                  <Select.Trigger>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Popover>
                    <Select.List>
                      <Select.Item
                        id='default'
                        textValue='Theme default'
                      >
                        <span
                          className='ins__face'
                          style={{ fontFamily: stackFor(state[group.base], group.base) }}
                        >
                          Theme default
                        </span>
                      </Select.Item>
                      {choices.map((choice) => (
                        <Select.Item
                          key={choice.id}
                          id={choice.id}
                          textValue={choice.label}
                        >
                          <span
                            className='ins__face'
                            style={{ fontFamily: choice.stack }}
                          >
                            {choice.label}
                          </span>
                        </Select.Item>
                      ))}
                      {selectedKey === 'custom' ? (
                        <Select.Item
                          id='custom'
                          textValue='Custom stack'
                          isDisabled
                        >
                          <span className='ins__face'>Custom stack</span>
                        </Select.Item>
                      ) : null}
                    </Select.List>
                  </Select.Popover>
                </Select.Root>
              );
            })}
            <p className='ins__hint'>
              One choice covers the whole group: the three display sizes take the same face, as they did when
              they shared a slot. Overline has no family of its own and follows label.
            </p>
          </Group>

          <Group title='Curated pairings'>
            <div className='ins__pairings'>
              {TYPE_PAIRINGS.map((pairing) => {
                const active =
                  state.sans === pairing.sans && state.serif === pairing.serif && state.mono === pairing.mono;
                return (
                  <button
                    key={pairing.id}
                    type='button'
                    className='ins__pairing'
                    data-active={active || undefined}
                    title={pairing.note}
                    onClick={() =>
                      applyPreset({ sans: pairing.sans, serif: pairing.serif, mono: pairing.mono })
                    }
                  >
                    <span className='ins__pairing-label'>
                      <span style={{ fontFamily: stackFor(pairing.sans, 'sans') }}>{pairing.sans}</span>
                      {' · '}
                      <span style={{ fontFamily: stackFor(pairing.serif, 'serif') }}>{pairing.serif}</span>
                    </span>
                    <span className='ins__pairing-note'>{pairing.note}</span>
                  </button>
                );
              })}
            </div>
            <p className='ins__hint'>Four combinations that were set and read. The selects below still mix freely.</p>
          </Group>


          <Group
            title='Contrast'
            description='Every foreground is nudged by the generator until it clears its target, so the audit re-measures a result that is AA by construction. A failing pair would mean the generator regressed — not that a seed was badly chosen.'
            aside={
              <span className={failing === 0 ? 'pill pill--ok' : 'pill pill--fail'}>
                {failing === 0 ? 'AA' : `${failing} fail`}
              </span>
            }
          >
            <ul
              id='audit'
              className='audit'
              tabIndex={-1}
              aria-live='polite'
            >
              {theme.audit.pairs.map((pair) => (
                <li
                  key={pair.label}
                  className='audit__row'
                  data-pass={pair.pass}
                >
                  <span
                    className='audit__pair'
                    aria-hidden='true'
                    style={{ background: pair.bgValue, color: pair.fgValue }}
                  >
                    Aa
                  </span>
                  <span className='audit__label'>{pair.label}</span>
                  <span className='audit__ratio'>
                    {pair.ratio.toFixed(2)}:1
                    <em> / {pair.required}:1</em>
                  </span>
                </li>
              ))}
            </ul>
          </Group>
            </div>
          </div>
        ) : null}


        <main className='stage'>
          <div className='stage__bar'>
            <div className='stage__bar-row'>
              {/* One row, one component: the views and the demo pages are the same kind of choice, so
                * they are the same control, separated by a rule rather than by a second bar. */}
              <SegmentedControl.Root
                aria-label='Studio views'
                selectionMode='single'
                disallowEmptySelection
                selectedKeys={[tab]}
                onSelectionChange={(keys) => {
                  const [next] = [...keys];
                  if (next) setTab(next as Tab);
                }}
              >
                {TABS.map((entry) => (
                  <SegmentedControl.Item
                    key={entry.id}
                    id={entry.id}
                  >
                    {entry.label}
                  </SegmentedControl.Item>
                ))}
              </SegmentedControl.Root>

              {tab === 'page' ? (
                <SegmentedControl.Root
                  aria-label='Demo page'
                  selectionMode='single'
                  disallowEmptySelection
                  selectedKeys={[page]}
                  onSelectionChange={(keys) => {
                    const [next] = [...keys];
                    if (next) setPage(next as DemoPage);
                  }}
                >
                  {PAGES.map((entry) => (
                    <SegmentedControl.Item
                      key={entry.id}
                      id={entry.id}
                    >
                      {entry.label}
                    </SegmentedControl.Item>
                  ))}
                </SegmentedControl.Root>
              ) : null}

              <div className='stage__controls'>
                {tab === 'page' ? (
                  <Button
                    emphasis='outline'
                    tone='neutral'
                    size='sm'
                    isPending={loading}
                    onPress={() => setLoading(true)}
                  >
                    Replay loading
                  </Button>
                ) : null}

                <SegmentedControl.Root
                  aria-label='Preview width'
                  selectionMode='single'
                  disallowEmptySelection
                  selectedKeys={[viewport]}
                  onSelectionChange={(keys) => {
                    const [next] = [...keys];
                    if (next) setViewport(next as Viewport);
                  }}
                >
                  <SegmentedControl.Item id='full'>Full</SegmentedControl.Item>
                  <SegmentedControl.Item id='tablet'>Tablet</SegmentedControl.Item>
                  <SegmentedControl.Item id='mobile'>Mobile</SegmentedControl.Item>
                </SegmentedControl.Root>

                <SegmentedControl.Root
                  aria-label='Scheme'
                  selectionMode='single'
                  disallowEmptySelection
                  selectedKeys={[state.scheme]}
                  onSelectionChange={(keys) => {
                    const [next] = [...keys];
                    if (next) set('scheme')(next as 'light' | 'dark');
                  }}
                >
                  <SegmentedControl.Item id='light'>Light</SegmentedControl.Item>
                  <SegmentedControl.Item id='dark'>Dark</SegmentedControl.Item>
                    </SegmentedControl.Root>

              </div>
            </div>
          </div>

          <div className='stage__scroll'>
            <div
              className='canvas'
              data-viewport={viewport}
              /*
               * The gallery is a specimen sheet, not a page: it sits on the theme's lightest neutral
               * instead of its canvas. The canvas carries the family's tint, and a tinted sheet under
               * tinted components is one hue judging another. The page previews keep the canvas.
               */
              data-sheet={tab === 'components' ? 'neutral' : undefined}
              /*
               * The density scale is published unlayered on purpose (see density.css), so a themed rule
               * inside @layer rdk.theme.variant loses to it. An inline style on the scope is the one
               * thing that outranks an unlayered rule without a specificity fight — and it is what makes
               * the Compact preset mean something. It sits on the canvas, not the app, so the chrome
               * around the preview keeps its own density.
               */
              style={{
                ['--rdk-scale-space' as string]: String(state.scale),
                ['--rdk-scale-font' as string]: String(state.fontScale),
              }}
              data-rdk-theme='studio'
              data-rdk-scheme={state.scheme}
            >
              <div className='canvas__inner'>
                <I18nProvider locale='it-IT'>
                {tab === 'page' && page === 'console' ? <PagePreview loading={loading} /> : null}
                {tab === 'page' && page === 'dashboard' ? (
                  <DashboardPage
                    loading={loading}
                    accent={state.accent}
                    tokens={theme.tokens}
                    onAccent={set('accent')}
                  />
                ) : null}
                {tab === 'page' && page === 'settings' ? <SettingsPage loading={loading} /> : null}
                {tab === 'components' ? <GalleryTab /> : null}
                {tab === 'icons' ? <IconsTab /> : null}
                {tab === 'type' ? (
                  <TypeSpecimen
                    state={state}
                    tokens={theme.tokens}
                    choices={FONT_CHOICES.serif}
                    onPick={(serif) => set('serif')(serif)}
                  />
                ) : null}
                {tab === 'tokens' ? <Tokens tokens={theme.tokens} /> : null}
                {tab === 'css' ? (
                  <pre className='canvas__code'>{theme.css}</pre>
                ) : null}
                </I18nProvider>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/*
       * The toast is fixed to the viewport, so it cannot live inside the canvas. It also cannot be themed by
       * the preview: RAC portals the region to <body> (see #49), which puts it outside the canvas scope, so
       * it wears the studio chrome's tokens — which is where it sits anyway.
       */}
      <Toast queue={studioToasts} />
    </div>
  );
}
