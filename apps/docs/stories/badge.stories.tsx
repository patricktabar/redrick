import { Badge, BADGE_EMPHASES, BADGE_SIZES, BADGE_TONES } from '@patricktabar/redrick-react/badge';
import type { Meta, StoryObj } from '@storybook/react';
import { IconSuccess } from '@patricktabar/redrick-react/icons';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Feedback & status/Badge',
  component: Badge,
  args: { children: 'claude-sonnet-4.5', tone: 'neutral' },
  argTypes: controls({
    tone: BADGE_TONES,
    emphasis: BADGE_EMPHASES,
    size: BADGE_SIZES,
    suffix: { type: 'ReactNode', description: 'A count or an icon after the label: `v2`, `12`.' },
    icon: { type: 'ReactNode', description: 'A leading decorative icon. The label carries the meaning.' },
    dot: { type: 'boolean', description: 'A tone-coloured status dot before the label; ignored when `icon` is set.' },
  }),
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

const tones = BADGE_TONES;

export const Playground: Story = {};

/** Six tones, four emphases: twenty-four labels, one component. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      {BADGE_EMPHASES.map((emphasis) => (
        <div
          key={emphasis}
          style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span style={{ inlineSize: 64, color: 'var(--rdk-color-fg-subtle)', fontSize: 12 }}>{emphasis}</span>
          {tones.map((tone) => (
            <Badge
              key={tone}
              tone={tone}
              emphasis={emphasis}
            >
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** `2xs` for a table row, `xs` beside a name, `sm` in a header. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'center' }}>
      <Badge
        size='2xs'
        tone='accent'
      >
        New
      </Badge>
      <Badge
        size='xs'
        tone='accent'
      >
        v2.4
      </Badge>
      <Badge
        size='sm'
        tone='accent'
      >
        Stable
      </Badge>
    </div>
  ),
};

/** A dot for a static state read at a glance, an icon for a known mark. */
export const WithIconAndDot: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', justifyItems: 'start' }}>
      <Badge
        tone='warning'
        dot
      >
        Bozza
      </Badge>
      <Badge
        tone='success'
        dot
      >
        Confermato
      </Badge>
      <Badge
        tone='success'
        icon={<IconSuccess />}
      >
        Confermato
      </Badge>
    </div>
  ),
};

/** Where it is used: a model, a tool count, a file state — all in one row. */
export const InContext: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'center', flexWrap: 'wrap' }}>
      <strong style={{ fontFamily: 'var(--rdk-font-family-label-md)', fontSize: 'var(--rdk-font-size-label-md)' }}>
        Research Assistant
      </strong>
      <Badge
        tone='accent'
        emphasis='outline'
      >
        claude-sonnet-4.5
      </Badge>
      <Badge suffix='2'>tools</Badge>
      <Badge
        tone='success'
        size='xs'
      >
        Verified
      </Badge>
    </div>
  ),
};

/** The count with the word that explains it: «In revisione · 3» is what a queue looks like. */
function BadgeRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-200)', alignItems: 'center' }}>
      <Badge tone='accent'>{copy.tags[0]} · 3</Badge>
      <Badge tone='success'>{copy.tags[1]} · 12</Badge>
      <Badge tone='danger'>{copy.tags[2]} · 2</Badge>
      <Badge tone='warning'>{copy.tags[4]}</Badge>
      <Badge tone='neutral'>{copy.tags[3]}</Badge>
    </div>
  );
}

export const RealContent: Story = { render: () => <BadgeRealContent /> };