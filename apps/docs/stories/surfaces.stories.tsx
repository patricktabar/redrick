import type { Meta, StoryObj } from '@storybook/react';

/**
 * Surface treatments are shared behaviour, not component options: the same data attributes apply to
 * a dialog panel, a menu, a floating card or a full-bleed band.
 */
const meta = { title: 'Foundations/Surfaces' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const busy =
  'linear-gradient(135deg, var(--rdk-color-accent-4), transparent 55%), repeating-linear-gradient(90deg, var(--rdk-color-neutral-3) 0 14px, transparent 14px 28px)';

const card: React.CSSProperties = {
  padding: 'var(--rdk-space-300)',
  borderRadius: 'var(--rdk-radius-surface)',
  display: 'grid',
  gap: 'var(--rdk-space-100)',
  maxInlineSize: '16rem',
};

export const Glass: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <section style={{ background: busy, padding: 'var(--rdk-space-500)', borderRadius: 'var(--rdk-radius-surface)' }}>
        <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap' }}>
          <div style={{ ...card, background: 'var(--rdk-color-bg-raised)' }}>
            <strong>Solid</strong>
            <span>bg-raised, no blur. The default for content that must not move.</span>
          </div>
          <div
            style={card}
            data-rdk-surface='glass-thin'
          >
            <strong>Glass, thin</strong>
            <span>8px blur. Menus, popovers, toolbars.</span>
          </div>
          <div
            style={card}
            data-rdk-surface='glass'
          >
            <strong>Glass</strong>
            <span>24px blur and an inner highlight. Dialogs and sheets.</span>
          </div>
        </div>
      </section>

      <section style={{ display: 'flex', gap: 0, borderRadius: 'var(--rdk-radius-surface)', overflow: 'hidden' }}>
        {(['flat', 'blend', 'glass'] as const).map((shade) => (
          <div
            key={shade}
            style={{
              position: 'relative',
              flex: 1,
              minBlockSize: '9rem',
              background: busy,
            }}
          >
            <div
              data-rdk-scrim={shade}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--rdk-color-fg-default)',
                fontWeight: 600,
              }}
            >
              scrim: {shade}
            </div>
          </div>
        ))}
      </section>

      <section style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap' }}>
        {(['accent-soft', 'neutral-soft'] as const).map((wash) => (
          <div
            key={wash}
            data-rdk-gradient={wash}
            data-rdk-texture='grain'
            style={{ ...card, backgroundColor: 'var(--rdk-color-bg-surface)', flex: 1, minInlineSize: '12rem' }}
          >
            <strong>{wash}</strong>
            <span>Soft radial wash with the grain overlay at 16%.</span>
          </div>
        ))}
      </section>
    </div>
  ),
};

/**
 * The background ladder, rendered rather than described. Five roles on four finely spaced ramp steps;
 * nothing here uses a shadow, because a level that needs one to be seen is a token that is wrong.
 */
const roles = [
  { token: 'raised', note: 'overlays, and a card inside a card' },
  { token: 'surface', note: 'cards, tables, toolbars' },
  { token: 'canvas', note: 'the page' },
  { token: 'sunken', note: 'table headers, wells, code blocks' },
  { token: 'field', note: 'single-line controls' },
] as const;

const Tile = ({ token, note }: { token: string; note: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--rdk-space-200)',
      blockSize: '3.5rem',
      paddingInline: 'var(--rdk-space-300)',
      borderRadius: 'var(--rdk-radius-sm)',
      border: '1px solid var(--rdk-color-border-subtle)',
      background: `var(--rdk-color-bg-${token})`,
      color: 'var(--rdk-color-fg-default)',
      fontFamily: 'var(--rdk-font-family-mono)',
      fontSize: 'var(--rdk-font-size-body-sm)',
    }}
  >
    <span>bg.{token}</span>
    <span style={{ color: 'var(--rdk-color-fg-subtle)', fontFamily: 'var(--rdk-font-family-label)' }}>{note}</span>
  </div>
);

export const Ladder: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxInlineSize: '34rem' }}>
      {roles.map((role) => (
        <Tile
          key={role.token}
          token={role.token}
          note={role.note}
        />
      ))}
    </div>
  ),
};

/** The ceiling is three nested levels: page → card → card-in-card, with a well and a field inside. */
export const Nested: Story = {
  render: () => (
    <div
      style={{
        maxInlineSize: '34rem',
        padding: 'var(--rdk-space-400)',
        borderRadius: 'var(--rdk-radius-surface)',
        background: 'var(--rdk-color-bg-canvas)',
        color: 'var(--rdk-color-fg-default)',
      }}
    >
      <p style={{ margin: '0 0 var(--rdk-space-200)', color: 'var(--rdk-color-fg-subtle)' }}>
        page — bg.canvas
      </p>
      <div
        style={{
          padding: 'var(--rdk-space-400)',
          borderRadius: 'var(--rdk-radius-surface)',
          background: 'var(--rdk-color-bg-surface)',
          border: '1px solid var(--rdk-color-border-subtle)',
        }}
      >
        <p style={{ margin: '0 0 var(--rdk-space-200)', color: 'var(--rdk-color-fg-subtle)' }}>card — bg.surface</p>
        <div
          style={{
            padding: 'var(--rdk-space-300)',
            borderRadius: 'var(--rdk-radius-md)',
            background: 'var(--rdk-color-bg-raised)',
            border: '1px solid var(--rdk-color-border-subtle)',
          }}
        >
          <p style={{ margin: '0 0 var(--rdk-space-150)', color: 'var(--rdk-color-fg-subtle)' }}>
            card in card — bg.raised
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--rdk-space-200)',
              padding: 'var(--rdk-space-150) var(--rdk-space-300)',
              borderRadius: 'var(--rdk-radius-sm)',
              background: 'var(--rdk-color-bg-sunken)',
            }}
          >
            <span style={{ fontFamily: 'var(--rdk-font-family-mono)' }}>well — bg.sunken</span>
            <span
              style={{
                marginInlineStart: 'auto',
                padding: 'var(--rdk-space-100) var(--rdk-space-200)',
                borderRadius: 'var(--rdk-radius-sm)',
                border: '1px solid var(--rdk-color-border-default)',
                background: 'var(--rdk-color-bg-field)',
              }}
            >
              input — bg.field
            </span>
          </div>
        </div>
      </div>
    </div>
  ),
};
