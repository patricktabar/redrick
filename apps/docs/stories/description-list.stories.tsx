import { DescriptionList } from '@patricktabar/redrick-react/description-list';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/DescriptionList',
  component: DescriptionList.Root,
  args: { children: null },
} satisfies Meta<typeof DescriptionList.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <DescriptionList.Root>
      <DescriptionList.Item term='Owner' details='Ada Lovelace' />
      <DescriptionList.Item term='Environment' details='production' />
      <DescriptionList.Item term='Version' details='v2.14.0' hint='deployed 4 minutes ago' />
      <DescriptionList.Item term='Region' details='eu-west-1' />
    </DescriptionList.Root>
  ),
};

export const Stacked: Story = {
  render: () => (
    <DescriptionList.Root layout='stacked'>
      <DescriptionList.Item term='Commit' details='b96abd9' hint='fix(docs): the masonry demo' />
      <DescriptionList.Item term='Author' details='Grace Hopper' />
      <DescriptionList.Item term='Checks' details='12 passed, 0 failed' />
    </DescriptionList.Root>
  ),
};

export const Columns: Story = {
  render: () => (
    <DescriptionList.Root layout='columns' columns={3}>
      <DescriptionList.Item term='Owner' details='Ada Lovelace' />
      <DescriptionList.Item term='Team' details='Platform' />
      <DescriptionList.Item term='Tier' details='Critical' />
      <DescriptionList.Item term='Region' details='eu-west-1' />
      <DescriptionList.Item term='Replicas' details='3' />
      <DescriptionList.Item term='Uptime' details='99.98%' />
    </DescriptionList.Root>
  ),
};

/** An absent value is stated, not left blank: a missing row reads as an oversight. */
export const Missing: Story = {
  render: () => (
    <DescriptionList.Root>
      <DescriptionList.Item term='Owner' details='Ada Lovelace' />
      <DescriptionList.Item term='Approver' />
    </DescriptionList.Root>
  ),
};
