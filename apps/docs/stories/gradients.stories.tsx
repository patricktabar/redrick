import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Foundations/Gradients',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const PRESETS = ['accent', 'aurora', 'mesh', 'scrim'] as const;

const card: CSSProperties = {
  display: 'grid',
  alignContent: 'end',
  gap: 2,
  blockSize: 132,
  padding: 14,
  borderRadius: 'var(--rdk-radius-lg)',
  border: '1px solid var(--rdk-color-border-subtle)',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
};

const title: CSSProperties = {
  fontFamily: 'var(--rdk-font-family-title-sm)',
  fontSize: 'var(--rdk-font-size-title-sm)',
  fontWeight: 600,
};

const meta_ = { fontSize: 'var(--rdk-font-size-label-sm)', opacity: 0.85 };

function Swatch({ preset, strength }: { preset: (typeof PRESETS)[number]; strength?: 'strong' }) {
  const label = strength ? `${preset} · strong` : preset;
  const withImage = preset === 'scrim';
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <div
        data-rdk-gradient={preset}
        data-rdk-gradient-strength={strength}
        style={{
          ...card,
          ...(withImage
            ? { backgroundImage: `var(--rdk-gradient-image-${strength ? 'scrim-strong' : 'scrim'}), url('./img/card-4.png')` }
            : undefined),
        }}
      >
        <div style={title}>{label}</div>
        <div style={meta_}>text uses --rdk-gradient-on-{preset}</div>
      </div>
    </div>
  );
}

/**
 * Five presets, each a complete `background-image` in a variable. Quiet is a tinted paper that keeps the ink of
 * the page; `strength='strong'` is a saturated field and brings its own light foreground.
 */
export const Presets: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 18, padding: 28, background: 'var(--rdk-color-bg-canvas)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 14 }}>
        {PRESETS.map((preset) => (
          <Swatch
            key={preset}
            preset={preset}
          />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 14 }}>
        {PRESETS.map((preset) => (
          <Swatch
            key={preset}
            preset={preset}
            strength='strong'
          />
        ))}
      </div>
      <p
        className='rdk-gradient-text'
        style={{ margin: 0, fontSize: '2rem', fontWeight: 600, fontFamily: 'var(--rdk-font-family-title-lg)' }}
      >
        A design system that ships its decisions
      </p>
    </div>
  ),
};

/** The same attribute on a real surface: a card face that must read as colour. */
export const OnASurface: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 16, padding: 28, background: 'var(--rdk-color-bg-canvas)' }}>
      <div
        data-rdk-gradient='mesh'
        data-rdk-gradient-strength='strong'
        style={{ ...card, blockSize: 200, padding: 20, borderRadius: 'var(--rdk-radius-surface)' }}
      >
        <div style={{ ...title, fontSize: '1.25rem' }}>Redrick Studio</div>
        <div style={meta_}>·· 4192 · 08/29</div>
      </div>
      <div
        data-rdk-gradient='aurora'
        style={{ ...card, blockSize: 200, padding: 20, borderRadius: 'var(--rdk-radius-surface)', border: 0 }}
      >
        <div style={{ ...title, fontSize: '1.25rem' }}>Quiet hero</div>
        <div style={meta_}>aurora · quiet</div>
      </div>
    </div>
  ),
};
