import { Separator } from '@patricktabar/redrick-react/separator';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';
import { Text } from '@patricktabar/redrick-react/typography';

const meta = { title: 'Components/Separator', component: Separator } satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <Separator />
      <Separator variant='strong' />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', height: 40 }}>
      <span>Left</span>
      <Separator orientation='vertical' />
      <span>Right</span>
    </div>
  ),
};

/** A separator between two real sections, with the copy that gives it a reason to exist. */
function SeparatorRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 560 }}>
      <Text
        size='title-sm'
        as='strong'
      >
        {copy.sections.done}
      </Text>
      <Separator />
      <Text
        as='p'
        size='body-sm'
        tone='muted'
      >
        {copy.page.tiles[0]?.description}
      </Text>
      <Separator variant='strong' />
      <Text
        size='title-sm'
        as='strong'
      >
        {copy.sections.next}
      </Text>
      <Text
        as='p'
        size='body-sm'
        tone='muted'
      >
        {copy.disclosure.body}
      </Text>
    </div>
  );
}

export const RealContent: Story = { render: () => <SeparatorRealContent /> };
