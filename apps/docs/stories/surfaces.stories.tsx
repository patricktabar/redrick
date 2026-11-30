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
    </div>
  ),
      <section style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap' }}>
        {(['accent-soft', 'neutral-soft'] as const).map((wash) => (
          <div
            key={wash}
            data-rdk-gradient={wash}
            data-rdk-texture='grain'
            style={{ ...card, background: 'var(--rdk-color-bg-surface)', flex: 1, minInlineSize: '12rem' }}
          >
            <strong>{wash}</strong>
            <span>Soft radial wash with the grain overlay at 16%.</span>
          </div>
        ))}
      </section>
    </div>
  ),
};
