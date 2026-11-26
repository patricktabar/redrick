import { Button } from '@patricktabar/redrick-react/button';
import { Popover } from '@patricktabar/redrick-react/popover';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Popover', component: Popover.Panel } satisfies Meta<typeof Popover.Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Popover.Trigger>
      <Button emphasis='outline'>Filters</Button>
      <Popover.Root>
        <Popover.Panel>
          <Popover.Title>Filters</Popover.Title>
          <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
            <Checkbox defaultSelected>Only unread</Checkbox>
            <Checkbox>Assigned to me</Checkbox>
          </div>
        </Popover.Panel>
      </Popover.Root>
    </Popover.Trigger>
  ),
};

export const WithArrow: Story = {
  render: () => (
    <Popover.Trigger>
      <Button emphasis='ghost'>Details</Button>
      <Popover.Root>
        <Popover.Arrow />
        <Popover.Panel>
          <Popover.Title>Invoice INV-1042</Popover.Title>
          <Popover.Description>Issued 12 May · paid 14 May</Popover.Description>
        </Popover.Panel>
      </Popover.Root>
    </Popover.Trigger>
  ),
};
