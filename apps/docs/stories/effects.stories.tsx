import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * Effects are treatments, not families: one attribute on an element the consumer already has, no props and no
 * JavaScript. They read the motion tokens, so both schemes and every preset follow, and every one of them keeps
 * its shape under `prefers-reduced-motion` — only the movement goes.
 *
 * The contract is small surfaces only: a spinning border repaints a conic gradient every frame, which is free
 * on a button and not free on a list of a hundred rows.
 */
const meta = {
  title: 'Foundations/Effects',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const stage: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: 28,
  padding: 40,
  background: 'var(--rdk-color-bg-canvas)',
};

const label: CSSProperties = {
  margin: 0,
  fontFamily: 'var(--rdk-font-family-label-sm)',
  fontSize: 'var(--rdk-font-size-label-sm)',
  fontWeight: 500,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: 'var(--rdk-color-fg-subtle)',
};

const panel: CSSProperties = {
  display: 'grid',
  alignContent: 'center',
  justifyItems: 'center',
  gap: 10,
  blockSize: 168,
  padding: 18,
  borderRadius: 'var(--rdk-radius-surface)',
  border: '1px solid var(--rdk-color-border-subtle)',
  color: 'var(--rdk-color-fg-default)',
  fontFamily: 'var(--rdk-font-family-title-sm)',
  fontSize: 'var(--rdk-font-size-title-sm)',
};

/* The fill is separate from `panel` on purpose: `background` is a shorthand, and writing it would wipe the
 * `background-image` the effect itself paints. */
const raised: CSSProperties = { background: 'var(--rdk-color-bg-raised)' };

const cell: CSSProperties = { display: 'grid', gap: 8 };

/**
 * The three treatments side by side. Hover nothing, click nothing: each one is the attribute alone.
 */
export const Overview: Story = {
  render: () => (
    <div style={stage}>
      <div style={cell}>
        <p style={label}>glow</p>
        <div
          data-rdk-fx='glow'
          data-fx-demo='glow'
          style={{ ...panel, ...raised, border: 0 }}
        >
          Radial halo
        </div>
      </div>

      <div style={cell}>
        <p style={label}>border-spin</p>
        <div
          data-rdk-fx='border-spin'
          data-fx-demo='border-spin'
          style={{ ...panel, background: 'var(--rdk-color-bg-surface)' }}
        >
          A rotating edge
        </div>
      </div>

      <div style={cell}>
        <p style={label}>shimmer · block</p>
        <div
          data-rdk-fx='shimmer'
          data-fx-demo='shimmer'
          style={{ ...panel, border: 0 }}
        >
          Pending…
        </div>
      </div>

      <div style={cell}>
        <p style={label}>shimmer · text</p>
        <div style={{ ...panel, border: 0 }}>
          <span
            data-rdk-fx='shimmer'
            data-rdk-fx-target='text'
            data-fx-demo='shimmer-text'
            style={{ fontSize: 'var(--rdk-font-size-headline-sm)', fontWeight: 600 }}
          >
            Generating a caption
          </span>
        </div>
      </div>
    </div>
  ),
};

/**
 * The same effects on the kind of surface they are meant for: a card that wants attention, and a button-shaped
 * element that is one press away. `--rdk-fx-color` moves the light to the tone of the surface.
 */
export const InContext: Story = {
  render: () => (
    <div style={{ ...stage, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <div
        data-rdk-fx='glow'
        data-fx-demo='glow-tone'
        style={{
          ...panel,
          ...raised,
          border: 0,
          blockSize: 200,
          justifyItems: 'start',
          alignContent: 'end',
          // The attribute sits on the rounded surface itself: the halo inherits that radius, so it wraps the
          // corners instead of being a rectangle around a rounded card.
          '--rdk-fx-color': 'color-mix(in oklab, var(--rdk-color-accent-9) 80%, transparent)',
        } as CSSProperties}
      >
        <span style={{ ...label, color: 'var(--rdk-color-fg-default)' }}>New</span>
        <span style={{ fontSize: '1.25rem' }}>Redrick Studio</span>
        <span style={{ ...label, textTransform: 'none', letterSpacing: 0 }}>a halo, not a shadow</span>
      </div>

      <div style={{ display: 'grid', gap: 14, alignContent: 'center' }}>
        <button
          type='button'
          data-rdk-fx='border-spin'
          data-fx-demo='border-spin-control'
          style={{
            ...panel,
            blockSize: 'auto',
            padding: '10px 18px',
            justifyItems: 'center',
            borderRadius: 'var(--rdk-radius-pill)',
            background: 'var(--rdk-color-bg-raised)',
            cursor: 'pointer',
          }}
        >
          Spin the edge
        </button>
        <span
          data-rdk-fx='shimmer'
          data-rdk-fx-target='text'
          data-fx-demo='shimmer-text-context'
          style={{ fontFamily: 'var(--rdk-font-family-headline-sm)', fontSize: 'var(--rdk-font-size-headline-sm)' }}
        >
          Thinking about the fourth paragraph
        </span>
      </div>
    </div>
  ),
};
