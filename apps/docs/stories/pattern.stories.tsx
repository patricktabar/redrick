import { Pattern, PATTERN_INTENSITIES, PATTERN_VARIANTS, type PatternVariant } from '@patricktabar/redrick-react/pattern';
import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Layout/Pattern',
  component: Pattern,
  parameters: { layout: 'fullscreen' },
  args: { variant: 'grid', size: 16, intensity: 'subtle' },
  argTypes: controls({
    variant: PATTERN_VARIANTS,
    intensity: PATTERN_INTENSITIES,
    size: { type: 'number', min: 4, max: 64, step: 2, description: "The tile's scale in pixels, not its density: every variant honours the same number." },
  }),
} satisfies Meta<typeof Pattern>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One texture, chosen from the select — the list comes from the component's own vocabulary. */
export const Playground: Story = {
  decorators: [
    (Story) => (
      <div
        style={{
          position: 'relative',
          blockSize: 240,
          margin: 24,
          borderRadius: 'var(--rdk-radius-lg)',
          overflow: 'hidden',
          background: 'var(--rdk-color-bg-surface)',
        }}
      >
        <Story />
        <p
          style={{
            position: 'absolute',
            insetBlockEnd: 16,
            insetInlineStart: 16,
            margin: 0,
            fontFamily: 'var(--rdk-font-family-label-md)',
            color: 'var(--rdk-color-fg-muted)',
          }}
        >
          Content sits above the texture
        </p>
      </div>
    ),
  ],
};

/** Every variant at the same tile size: eighteen textures, one number to learn. */
export const All: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, padding: 24 }}>
      {PATTERN_VARIANTS.map((variant: PatternVariant) => (
        <div
          key={variant}
          style={{
            position: 'relative',
            blockSize: 120,
            overflow: 'hidden',
            borderRadius: 'var(--rdk-radius-md)',
            background: 'var(--rdk-color-bg-surface)',
          }}
        >
          <Pattern
            variant={variant}
            intensity='strong'
          />
          <span
            style={{
              position: 'absolute',
              inset: 8,
              fontFamily: 'var(--rdk-font-family-label-sm)',
              color: 'var(--rdk-color-fg-muted)',
            }}
          >
            {variant}
          </span>
        </div>
      ))}
    </div>
  ),
};

/**
 * Grain over a gradient. The band carries the gradient and isolates the blend; the grain is `noise` with the
 * ink set to white or black and `mix-blend-mode: overlay`, so it lightens and darkens the gradient instead of
 * sitting on it as a flat layer.
 */
export const GrainOnGradient: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16, padding: 24 }}>
      {[
        { label: 'white ink, overlay — foil', ink: '#fff' },
        { label: 'black ink, overlay — film grain', ink: '#000' },
      ].map(({ label, ink }) => (
        <div
          key={label}
          style={{
            position: 'relative',
            blockSize: 160,
            overflow: 'hidden',
            borderRadius: 'var(--rdk-radius-lg)',
            isolation: 'isolate',
            background:
              'linear-gradient(120deg, var(--rdk-color-accent-9) 0%, var(--rdk-color-accent-6) 55%, var(--rdk-color-accent-4) 100%)',
          }}
        >
          <Pattern
            variant='noise'
            intensity='strong'
            style={{ '--rdk-pattern-ink': ink, mixBlendMode: 'overlay' } as CSSProperties}
          />
          <span
            style={{
              position: 'absolute',
              inset: 12,
              fontFamily: 'var(--rdk-font-family-label-sm)',
              color: 'var(--rdk-color-accent-12)',
            }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  ),
};
