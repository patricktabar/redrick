import { Button } from '@patricktabar/redrick-react/button';
import { Menu } from '@patricktabar/redrick-react/menu';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Menu', component: Menu.Root } satisfies Meta<typeof Menu.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Actions</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Item id='rename'>Rename</Menu.Item>
          <Menu.Item id='duplicate'>Duplicate</Menu.Item>
          <Menu.Separator />
          <Menu.Item id='delete'>Delete</Menu.Item>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

export const WithShortcuts: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Edit</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Item
            id='cut'
            textValue='Cut'
          >
            Cut <Menu.Shortcut>⌘X</Menu.Shortcut>
          </Menu.Item>
          <Menu.Item
            id='copy'
            textValue='Copy'
          >
            Copy <Menu.Shortcut>⌘C</Menu.Shortcut>
          </Menu.Item>
          <Menu.Item
            id='paste'
            textValue='Paste'
          >
            Paste <Menu.Shortcut>⌘V</Menu.Shortcut>
          </Menu.Item>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

export const Sections: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Sort</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Section>
            <Menu.SectionHeader>Sort by</Menu.SectionHeader>
            <Menu.Item id='name'>Name</Menu.Item>
            <Menu.Item id='date'>Date modified</Menu.Item>
          </Menu.Section>
          <Menu.Separator />
          <Menu.Section>
            <Menu.SectionHeader>Danger zone</Menu.SectionHeader>
            <Menu.Item id='archive'>Archive</Menu.Item>
          </Menu.Section>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};
