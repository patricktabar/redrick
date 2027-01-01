import { Tile } from '@patricktabar/redrick-react/tile';
import { Status } from '@patricktabar/redrick-react/status';
import { Text } from '@patricktabar/redrick-react/typography';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Layout/Tile',
  component: Tile,
  // `title` is required, so the story that only renders must still satisfy the type.
  args: { title: 'Apollo · production' },
} satisfies Meta<typeof Tile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    title: 'Apollo · production',
    description: 'Promoted 4 minutes ago by Ada Lovelace. Rollback is available for 24 hours.',
    meta: 'v2.14.0',
  },
};

export const Interactive: Story = {
  args: {
    title: 'Comet · staging',
    description: 'Rolled back after the smoke test failed. The last green build is still deployable.',
    meta: 'v2.13.2',
    href: '#comet',
    interactive: true,
  },
};

export const WithStatus: Story = {
  args: {
    title: 'Apollo · preview',
    description: 'Opened by a pull request, waiting for one approval.',
    meta: <Status size='sm' tone='warning'>Waiting</Status>,
  },
};

/** A title that qualifies rather than names — a preview, a draft — takes the secondary support ink. */
export const SupportTitle: Story = {
  args: {
    title: (
      <Text
        as='span'
        size='title-sm'
        tone='support'
      >
        Apollo · preview
      </Text>
    ),
    description: 'Opened by a pull request, waiting for one approval.',
    meta: (
      <Status
        size='sm'
        tone='warning'
      >
        Waiting
      </Status>
    ),
  },
};

export const Row: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--rdk-space-300)' }}>
      <Tile title='Apollo · production' description='Healthy, v2.14.0.' meta='v2.14.0' />
      <Tile title='Apollo · preview' description='Waiting for an approval.' meta='v2.15.0-rc.1' />
      <Tile title='Comet · staging' description='Rolled back after a failed smoke test.' meta='v2.13.2' />
    </div>
  ),
};
