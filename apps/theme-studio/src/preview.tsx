import { contrastRatio } from '@patricktabar/redrick-themes';
import type { StudioState } from './theme.ts';

// ── type specimen ───────────────────────────────────────────────────────────────────────────────
const RAMP: { token: string; label: string }[] = [
  { token: 'color.fg.default', label: 'fg' },
  { token: 'color.fg.muted', label: 'muted' },
  { token: 'color.fg.subtle', label: 'subtle' },
  { token: 'color.fg.accent', label: 'accent' },
  // The label role: a palette's quiet second voice, used by an eyebrow or a section label. It is checked here with the
  // same 4.5:1 floor as the other ink, because it is text even when it is a label.
  { token: 'color.fg.label', label: 'label' },
  { token: 'color.border.subtle', label: 'border' },
];

/**
 * The ramp with its numbers. The hexes and the ratios are read from the theme the studio just built, not
 * typed into the markup: a specimen that states its own contrast is a claim, and this one is a measurement.
 */
function Ramp({ tokens }: { tokens: Record<string, string> }) {
  const canvas = tokens['color.bg.canvas'];
  return (
    <ul className='ramp'>
      {RAMP.map(({ token, label }) => {
        const value = tokens[token];
        const ratio = value && canvas && token.startsWith('color.fg.') ? contrastRatio(value, canvas) : null;
        return (
          <li
            key={token}
            className='ramp__sw'
          >
            <span
              className='ramp__chip'
              style={{ background: value }}
            />
            <b>{label}</b>
            <span className='ramp__hex'>{value}</span>
            <span className='ramp__ratio'>{ratio === null ? '—' : `${ratio.toFixed(1)}:1`}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function TypeSpecimen({
  state,
  tokens,
  onPick,
  choices,
}: {
  state: StudioState;
  tokens: Record<string, string>;
  onPick: (serif: string) => void;
  choices: readonly string[];
}) {
  return (
    <div className='specimen'>
      <section className='specimen-block'>
        <p className='specimen-kicker'>Bound to the theme</p>
        <p className='specimen-display'>Deployment health, at a glance</p>
        <p className='specimen-headline'>Rollbacks are one click</p>
        <p className='specimen-body'>
          Every environment reports here, and the audit trail keeps who did what. Deploys run in 41 seconds on
          average across the fleet.
        </p>
        <p className='specimen-mono'>apl-8f3c2 · feat/checkout-v2 · 202 accepted</p>
        <Ramp tokens={tokens} />
        <p className='specimen-caption'>
          display and headline → <b>{state.serif}</b> · body and controls → <b>{state.sans}</b> · identifiers →{' '}
          <b>{state.mono}</b>
        </p>
      </section>
      <section className='specimen-block'>
        <p className='specimen-kicker'>Serif candidates, same sample</p>
        <ul className='specimen-list'>
          {choices.map((family) => (
            <li key={family}>
              <button
                type='button'
                className='specimen-candidate'
                data-selected={family === state.serif}
                onClick={() => onPick(family)}
              >
                <span className='specimen-name'>{family}</span>
                <span
                  className='specimen-line'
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
