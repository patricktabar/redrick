import { Bubble, type BubbleVariant } from '@patricktabar/redrick-react/bubble';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Bubble',
  component: Bubble,
  args: { children: 'I checked the registry output and removed the stale route.' },
} satisfies Meta<typeof Bubble>;
export default meta;
type Story = StoryObj<typeof meta>;

const variants: BubbleVariant[] = ['default', 'tint', 'muted', 'outline', 'danger', 'ghost'];

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', justifyItems: 'start' }}>
      {variants.map((variant) => (
        <Bubble key={variant} variant={variant}>
          {variant === 'default' ? 'The default box for the other speaker.' : variant}
        </Bubble>
      ))}
    </div>
  ),
};

/** Alternating sides: one bubble per speaker, the squared corner on the side they sit on. */
export const Alignment: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', inlineSize: 380 }}>
      <Bubble variant='default'>Which plan includes audit logs?</Bubble>
      <Bubble variant='tint' align='end'>Business and above.</Bubble>
      <Bubble variant='ghost' fullWidth>
        Audit logs are kept for 400 days and can be exported from Settings → Logs.
      </Bubble>
    </div>
  ),
};
