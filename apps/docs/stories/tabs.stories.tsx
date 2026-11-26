import { Tabs } from '@patricktabar/redrick-react/tabs';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Tabs', component: Tabs.Root } satisfies Meta<typeof Tabs.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Tabs.Root defaultSelectedKey='overview'>
      <Tabs.List aria-label='Project sections'>
        <Tabs.Tab id='overview'>Overview</Tabs.Tab>
        <Tabs.Tab id='activity'>Activity</Tabs.Tab>
        <Tabs.Tab id='settings'>Settings</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id='overview'>Everything about the project at a glance.</Tabs.Panel>
      <Tabs.Panel id='activity'>Recent changes and comments.</Tabs.Panel>
      <Tabs.Panel id='settings'>Name, visibility and integrations.</Tabs.Panel>
    </Tabs.Root>
  ),
};

export const WithDisabled: Story = {
  render: () => (
    <Tabs.Root defaultSelectedKey='a'>
      <Tabs.List aria-label='Sections'>
        <Tabs.Tab id='a'>Active</Tabs.Tab>
        <Tabs.Tab id='b'>Pending</Tabs.Tab>
        <Tabs.Tab
          id='c'
          isDisabled
        >
          Archived
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id='a'>Active items</Tabs.Panel>
      <Tabs.Panel id='b'>Pending items</Tabs.Panel>
      <Tabs.Panel id='c'>Archived items</Tabs.Panel>
    </Tabs.Root>
  ),
};
