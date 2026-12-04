import { useMemo, useState } from 'react';
import { Copy, Download, ExternalLink, Moon, Sun } from 'lucide-react';
import { Button } from '@patricktabar/redrick-react/button';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { buildTheme, FONT_CHOICES, initialState, PRESETS, type StudioState } from './theme.ts';
import './studio.css';

type Tab = 'preview' | 'type' | 'tokens' | 'css';

const TABS: Tab[] = ['preview', 'type', 'tokens', 'css'];

function Control({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className='studio__control'>
      <span className='studio__control-label'>{label}</span>
      <span className='studio__control-row'>
        <input
          type='color'
          className='studio__swatch'
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${label} colour`}
        />
        <input
          type='text'
          className='studio__hex'
          value={value}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
        />
      </span>
    </label>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className='studio__control'>
      <span className='studio__control-label'>
        {label} <em>{value.toFixed(2)}</em>
      </span>
      <input
        type='range'
        className='studio__range'
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

/**
 * The type view exists because the component preview is sans almost everywhere: changing the serif
 * family there changed nothing on screen. This renders the theme's own display/headline/body roles
 * next to every serif candidate, on the same line, so a choice can be made without exporting.
 */
function TypeSpecimen({ state, onPick }: { state: StudioState; onPick: (serif: string) => void }) {
  return (
    <div className='studio__type'>
      <section className='studio__type-block'>
        <p className='studio__type-kicker'>Bound to the theme</p>
        <p className='studio__type-display'>Deployment health, at a glance</p>
        <p className='studio__type-headline'>Rollbacks are one click</p>
        <p className='studio__type-body'>
          Every environment reports here, and the audit trail keeps who did what. Deploys run in 41
          seconds on average across the fleet.
        </p>
        <p className='studio__type-mono'>apl-8f3c2 · feat/checkout-v2 · 202 accepted</p>
        <p className='studio__type-caption'>
          display and headline → <b>{state.serif}</b> · body and controls → <b>{state.sans}</b> ·
          identifiers → <b>{state.mono}</b>
        </p>
      </section>
      <section className='studio__type-block'>
        <p className='studio__type-kicker'>Serif candidates, same sample</p>
        <ul className='studio__type-list'>
          {FONT_CHOICES.serif.map((family) => (
            <li key={family}>
              <button
                type='button'
                className='studio__type-candidate'
                data-selected={family === state.serif}
                onClick={() => onPick(family)}
              >
                <span className='studio__type-name'>{family}</span>
                <span
                  className='studio__type-line'
                  style={{ fontFamily: `"${family}", Georgia, serif` }}
                >
                  Deployment health
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Preview() {
  return (
    <div className='studio__preview-grid'>
      <section>
        <h3>Buttons</h3>
        <div className='studio__row'>
          <Button>Primary</Button>
          <Button emphasis='soft'>Soft</Button>
          <Button emphasis='outline'>Outline</Button>
          <Button
            tone='danger'
            emphasis='soft'
          >
            Danger
          </Button>
        </div>
      </section>
      <section>
        <h3>Form</h3>
        <div className='studio__stack'>
          <TextField.Root defaultValue='ada@example.com'>
            <TextField.Label>Email</TextField.Label>
            <TextField.Control />
            <TextField.Description>Used for receipts only.</TextField.Description>
          </TextField.Root>
          <Checkbox defaultSelected>Email me about releases</Checkbox>
          <Switch defaultSelected>Two-factor authentication</Switch>
        </div>
      </section>
      <section>
        <h3>Tags</h3>
        <TagGroup.Root aria-label='Status'>
          <TagGroup.List>
            <TagGroup.Tag tone='success'>Paid</TagGroup.Tag>
            <TagGroup.Tag tone='warning'>Pending</TagGroup.Tag>
            <TagGroup.Tag tone='danger'>Overdue</TagGroup.Tag>
          </TagGroup.List>
        </TagGroup.Root>
      </section>
      <section>
        <h3>Surface</h3>
        <div className='studio__card'>
          <strong>Enterprise</strong>
          <p>Unlimited seats, SSO, audit log.</p>
          <Button emphasis='soft'>Choose plan</Button>
        </div>
      </section>
    </div>
  );
}

function Tokens({ tokens }: { tokens: Record<string, string> }) {
  const entries = Object.entries(tokens).sort(([a], [b]) => a.localeCompare(b));
  return (
    <table className='studio__tokens'>
      <thead>
        <tr>
          <th>Token</th>
          <th>Value</th>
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
                className='studio__token-swatch'
                style={{ background: value }}
              />
              <code>{value}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const CONSOLE_URL = 'http://localhost:3001';

export function ThemeStudio() {
  const [state, setState] = useState<StudioState>(initialState);
  const [tab, setTab] = useState<Tab>('preview');
  const theme = useMemo(() => buildTheme(state), [state]);

  const set =
    <K extends keyof StudioState>(key: K) =>
    (value: StudioState[K]) =>
      setState((current) => ({ ...current, [key]: value }));

  const applyPreset = (patch: Partial<StudioState>) => setState((current) => ({ ...current, ...patch }));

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

  return (
    <div
      className='studio'
      /*
       * The density scale is published unlayered on purpose (see density.css), so a themed rule inside
       * @layer rdk.theme.variant loses to it. An inline style on the scope is the one thing that outranks an
       * unlayered rule without a specificity fight — and it is what makes the Compact preset mean something.
       */
      style={{
        ['--rdk-scale-space' as string]: String(state.scale),
        ['--rdk-scale-font' as string]: String(state.fontScale),
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: theme.css }} />

      <aside className='studio__panel'>
        <header className='studio__header'>
          <h1>Theme studio</h1>
          <p>Ramps, tokens and contrast, generated by the same code the packages ship.</p>
        </header>

        <div className='studio__presets'>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type='button'
              className='studio__preset'
              onClick={() => applyPreset(preset.state)}
            >
              <span
                className='studio__preset-swatch'
                aria-hidden='true'
                style={{ background: preset.state.accent ?? state.accent }}
              />
              {preset.label}
            </button>
          ))}
        </div>

        <div className='studio__fieldset'>
          <Control
            label='Neutral'
            value={state.neutral}
            onChange={set('neutral')}
          />
          <Control
            label='Accent'
            value={state.accent}
            onChange={set('accent')}
          />
        </div>

        <div className='studio__fieldset'>
          <Control
            label='Danger'
            value={state.danger}
            onChange={set('danger')}
          />
          <Control
            label='Success'
            value={state.success}
            onChange={set('success')}
          />
          <Control
            label='Warning'
            value={state.warning}
            onChange={set('warning')}
          />
        </div>

        <div className='studio__fieldset'>
          <div className='studio__control'>
            <span className='studio__control-label'>Scheme</span>
            <div className='studio__scheme'>
              {(['light', 'dark'] as const).map((scheme) => (
                <Button
                  key={scheme}
                  size='sm'
                  emphasis={state.scheme === scheme ? 'soft' : 'outline'}
                  aria-pressed={state.scheme === scheme}
                  onClick={() => set('scheme')(scheme)}
                  startIcon={scheme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
                >
                  {scheme === 'light' ? 'Light' : 'Dark'}
                </Button>
              ))}
            </div>
          </div>
          <Range
            label='Density'
            value={state.scale}
            min={0.75}
            max={1.5}
            step={0.125}
            onChange={set('scale')}
          />
          <Range
            label='Radius'
            value={state.radiusScale}
            min={0}
            max={2}
            step={0.25}
            onChange={set('radiusScale')}
          />
          <Range
            label='Type scale'
            value={state.fontScale}
            min={0.8}
            max={1.4}
            step={0.05}
            onChange={set('fontScale')}
          />
        </div>

        <div className='studio__fieldset'>
          {(['sans', 'serif', 'mono'] as const).map((role) => (
            <label
              key={role}
              className='studio__control'
            >
              <span className='studio__control-label'>{role}</span>
              <select
                className='studio__select'
                value={state[role]}
                onChange={(event) => set(role)(event.target.value)}
              >
                {FONT_CHOICES[role].map((family) => (
                  <option
                    key={family}
                    value={family}
                  >
                    {family}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <p className='studio__hint'>
            Every named family ships with the package; the system entries (system-ui, Helvetica, Georgia,
            ui-monospace, Menlo) use whatever the machine has, which is the point of having them.
          </p>
        </div>

        <section
          className='studio__audit'
          aria-live='polite'
        >
          <h2>
            Contrast{' '}
            <span className={theme.ok ? 'studio__badge studio__badge--ok' : 'studio__badge studio__badge--fail'}>
              {theme.ok ? 'passes AA' : `${theme.audit.failures.length} failing pairs`}
            </span>
          </h2>
          <ul>
            {theme.audit.pairs.slice(0, 6).map((pair) => (
              <li
                key={pair.label}
                className={pair.ratio >= pair.required ? '' : 'studio__audit-fail'}
              >
                <span>{pair.label}</span>
                <code>{pair.ratio.toFixed(2)}:1</code>
              </li>
            ))}
          </ul>
        </section>

        <div className='studio__actions'>
          <Button
            onClick={download}
            isDisabled={!theme.ok}
            startIcon={<Download size={16} />}
          >
            Download CSS
          </Button>
          <Button
            emphasis='outline'
            onClick={() => {
              void navigator.clipboard?.writeText(theme.css);
            }}
            startIcon={<Copy size={16} />}
          >
            Copy CSS
          </Button>
          <Button
            emphasis='outline'
            onClick={openInConsole}
            isDisabled={!theme.ok}
            startIcon={<ExternalLink size={16} />}
          >
            Open in console
          </Button>
        </div>
      </aside>

      <main className='studio__main'>
        <div
          className='studio__tabs'
          role='tablist'
          aria-label='Studio views'
        >
          {TABS.map((name) => (
            <button
              key={name}
              type='button'
              role='tab'
              aria-selected={tab === name}
              className='studio__tab'
              onClick={() => setTab(name)}
            >
              {name === 'css' ? 'CSS output' : name === 'tokens' ? 'Tokens' : name === 'type' ? 'Type' : 'Preview'}
            </button>
          ))}
        </div>

        <div
          className='studio__canvas'
          data-rdk-theme='studio'
          data-rdk-scheme={state.scheme}
        >
          {tab === 'preview' ? <Preview /> : null}
          {tab === 'type' ? <TypeSpecimen state={state} onPick={(serif) => set('serif')(serif)} /> : null}
          {tab === 'tokens' ? <Tokens tokens={theme.tokens} /> : null}
          {tab === 'css' ? <pre className='studio__code'>{theme.css}</pre> : null}
        </div>
      </main>
    </div>
  );
}
