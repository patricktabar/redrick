import { Button } from '@patricktabar/redrick-react/button';
import { IconCopy, IconMore, IconSearch, IconX } from '@patricktabar/redrick-react';
import { Menu } from '@patricktabar/redrick-react/menu';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Menu', component: Menu.Root } satisfies Meta<typeof Menu.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Icons left, hints right, and the destructive action separated at the bottom. */
export const Playground: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Actions</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Section>
            <Menu.Item
              id='rename'
              icon={<IconSearch />}
              shortcut='⌘R'
            >
              Rename…
            </Menu.Item>
            <Menu.Item
              id='duplicate'
              icon={<IconCopy />}
              shortcut='⌘D'
            >
              Duplicate
            </Menu.Item>
          </Menu.Section>
          <Menu.Separator />
          <Menu.Section aria-label='Destructive'>
            <Menu.Item
              id='delete'
              icon={<IconX />}
              emphasis='danger'
              shortcut='⌘⌫'
            >
              Delete…
            </Menu.Item>
          </Menu.Section>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

/** Checkboxes for independent toggles, radios for one-of-many, both at the trailing edge. */
export const Selection: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)' }}>
      <Menu.Trigger>
        <Button emphasis='outline'>Columns</Button>
        <Menu.Popover>
          <Menu.Root
            selectionMode='multiple'
            defaultSelectedKeys={['status']}
          >
            <Menu.SectionHeader>Visible columns</Menu.SectionHeader>
            <Menu.Item id='status'>Status</Menu.Item>
            <Menu.Item id='branch'>Branch</Menu.Item>
            <Menu.Item id='commit'>Commit</Menu.Item>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>

      <Menu.Trigger>
        <Button emphasis='outline'>Sort by</Button>
        <Menu.Popover>
          <Menu.Root
            selectionMode='single'
            defaultSelectedKeys={['modified']}
          >
            <Menu.SectionHeader>Sort by</Menu.SectionHeader>
            <Menu.Item id='name'>Name</Menu.Item>
            <Menu.Item id='modified'>Date modified</Menu.Item>
            <Menu.Item id='size'>Size</Menu.Item>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>
    </div>
  ),
};

/** Title plus description, for menus where the label alone does not say enough. */
export const WithDescriptions: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Publish</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Section>
            <Menu.SectionHeader>Publish to</Menu.SectionHeader>
            <Menu.Item
              id='preview'
              textValue='Preview'
            >
              Preview
              <Menu.ItemDescription>Ephemeral URL, torn down after 7 days.</Menu.ItemDescription>
            </Menu.Item>
            <Menu.Item
              id='staging'
              textValue='Staging'
            >
              Staging
              <Menu.ItemDescription>Team-visible, no production traffic.</Menu.ItemDescription>
            </Menu.Item>
            <Menu.Item
              id='production'
              textValue='Production'
            >
              Production
              <Menu.ItemDescription>Serves customer traffic. Requires approval.</Menu.ItemDescription>
            </Menu.Item>
          </Menu.Section>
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
            shortcut='⌘X'
          >
            Cut
          </Menu.Item>
          <Menu.Item
            id='copy'
            shortcut='⌘C'
          >
            Copy
          </Menu.Item>
          <Menu.Item
            id='paste'
            shortcut='⌘V'
          >
            Paste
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
            <Menu.Item
              id='archive'
              emphasis='danger'
            >
              Archive
            </Menu.Item>
          </Menu.Section>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

/** A submenu keeps the same geometry: icons left, chevron right, same row height. */
export const Submenu: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Share</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Item
            id='copy-link'
            icon={<IconCopy />}
          >
            Copy link
          </Menu.Item>
          <Menu.Submenu>
            <Menu.Item
              id='share-to'
              icon={<IconMore />}
            >
              Share to…
            </Menu.Item>
            <Menu.Popover>
              <Menu.Root>
                <Menu.Item id='email'>Email</Menu.Item>
                <Menu.Item id='sms'>SMS</Menu.Item>
              </Menu.Root>
            </Menu.Popover>
          </Menu.Submenu>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

/**
 * The position is a default, not a rule: a product that puts selection first can move the indicator
 * without forking the row. Same for the icon.
 */
export const AlternateSlots: Story = {
  render: () => (
    <Menu.Trigger>
      <Button emphasis='outline'>Selection first</Button>
      <Menu.Popover>
        <Menu.Root
          selectionMode='single'
          defaultSelectedKeys={['compact']}
        >
          <Menu.Item
            id='comfortable'
            indicatorSide='start'
          >
            Comfortable
          </Menu.Item>
          <Menu.Item
            id='compact'
            indicatorSide='start'
          >
            Compact
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item
            id='reset'
            icon={<IconX />}
            iconSide='end'
          >
            Reset to default
          </Menu.Item>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

