import { Pattern, type PatternVariant } from '@patricktabar/redrick-react/pattern';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Pattern',
  component: Pattern,
  parameters: { layout: 'fullscreen' },
  args: { variant: 'grid', size: 16, intensity: 'subtle' },
  decorators: [
    (Story) => (
      <div style={{ position: 'relative', blockSize: 240, margin: 24, borderRadius: 'var(--rdk-radius-lg)', overflow: 'hidden', background: 'var(--rdk-color-bg-surface)' }}>
        <Story />
        <p style={{ position: 'absolute', insetBlockEnd: 16, insetInlineStart: 16, margin: 0, fontFamily: 'var(--rdk-font-family-label-md)', color: 'var(--rdk-color-fg-muted)' }}>
          Content sits above the texture
        </p>
      </div>
    ),
  ],
} satisfies Meta<typeof Pattern>;
export default meta;
type Story = StoryObj<typeof meta>;

const variants: PatternVariant[] = ['grid', 'dots', 'checkers', 'stripes', 'noise'];

export const Playground: Story = {};

/** Every variant at the same tile size: five textures, one number to learn. */
export const All: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, padding: 24 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ position: 'relative', blockSize: 120, overflow: 'hidden', borderRadius: 'var(--rdk-radius-md)', background: 'var(--rdk-color-bg-surface)' }}>
          <Pattern variant={variant} />
          <span style={{ position: 'absolute', inset: 8, fontFamily: 'var(--rdk-font-family-label-sm)', color: 'var(--rdk-color-fg-subtle)' }}>{variant}</span>
        </div>
      ))}
    </div>
  ),
};
