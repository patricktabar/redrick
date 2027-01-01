import { Button } from '@patricktabar/redrick-react/button';
import { IconCopy, IconMore, IconSearch, IconX } from '@patricktabar/redrick-react';
import { Menu } from '@patricktabar/redrick-react/menu';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';
import { useState } from 'react';

const meta = { title: 'Collections/Menu', component: Menu.Root } satisfies Meta<typeof Menu.Root>;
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

/** Right-click or Shift+F10 opens the same menu on the target at the pointer. */
export const ContextMenu: Story = {
  render: () => (
    <Menu.ContextTrigger aria-label='Project Atlas'>
      <div
        style={{
          display: 'grid',
          gap: 'var(--rdk-space-100)',
          padding: 'var(--rdk-space-400)',
          border: '1px dashed var(--rdk-color-border-default)',
          borderRadius: 'var(--rdk-radius-surface)',
          maxWidth: '20rem',
        }}
      >
        <strong>Project Atlas</strong>
        <span style={{ color: 'var(--rdk-color-fg-muted)' }}>
          Right-click here, or focus it and press Shift+F10.
        </span>
      </div>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Section>
            <Menu.SectionHeader>Project</Menu.SectionHeader>
            <Menu.Item
              id='open'
              icon={<IconSearch />}
            >
              Open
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
            >
              Delete…
            </Menu.Item>
          </Menu.Section>
        </Menu.Root>
      </Menu.Popover>
    </Menu.ContextTrigger>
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

/** A long menu: the last row fetches the next page, and says so while it does. */
const AsyncDemo = () => {
  const [items, setItems] = useState(['Apollo', 'Borealis', 'Cassiopeia']);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const loadMore = () => {
    setLoading(true);
    setTimeout(() => {
      setItems((prev) => [...prev, ...['Draco', 'Eridanus', 'Fornax'].slice(0, 2).map((name) => `${name} ${prev.length}`)]);
      setLoading(false);
      setDone(true);
    }, 900);
  };

  return (
    <Menu.Trigger>
      <Menu.Button className='rdk-button' data-emphasis='outline'>Projects</Menu.Button>
      <Menu.Popover>
        <Menu.Root aria-label='Projects'>
          {items.map((item) => (
            <Menu.Item key={item}>{item}</Menu.Item>
          ))}
          {done ? <Menu.Item isDisabled>No more projects</Menu.Item> : <Menu.LoadMore isLoading={loading} onLoadMore={loadMore} />}
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  );
};

export const Async: Story = { render: () => <AsyncDemo /> };

/** Nothing to show is a state with a shape, not a blank panel. */
export const Empty: Story = {
  render: () => (
    <Menu.Trigger>
      <Menu.Button className='rdk-button' data-emphasis='outline'>Assign</Menu.Button>
      <Menu.Popover>
        <Menu.Root
          aria-label='Assign'
          emptyState={<Menu.EmptyState title='No teammates left' description='Everyone on this project is already assigned.' />}
        />
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

/** Items that navigate: a menu row can be a link, and the browser keeps its modifier-key behaviour. */
export const Links: Story = {
  render: () => (
    <Menu.Trigger>
      <Menu.Button className='rdk-button' data-emphasis='outline'>Docs</Menu.Button>
      <Menu.Popover>
        <Menu.Root aria-label='Docs'>
          <Menu.Item href='https://react-spectrum.adobe.com/react-aria/' target='_blank' rel='noreferrer'>
            React Aria
          </Menu.Item>
          <Menu.Item href='https://www.w3.org/WAI/ARIA/apg/' target='_blank' rel='noreferrer'>
            ARIA Authoring Practices
          </Menu.Item>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  ),
};

/**
 * The actions of a quote, with the one that cannot be undone separated at the bottom. The menu opens on
 * mount: a screenshot pass cannot click, and the panel is the part worth seeing.
 */
function MenuRealContent() {
  const copy = useRealCopy();
  return (
    <Menu.Trigger defaultOpen>
      <Button emphasis='outline'>{copy.menu.label}</Button>
      <Menu.Popover>
        <Menu.Root>
          <Menu.Section aria-label={copy.menu.label}>
            {copy.menu.items.slice(0, 3).map((item) => (
              <Menu.Item
                key={item.id}
                id={item.id}
                shortcut={item.shortcut}
              >
                {item.label}
              </Menu.Item>
            ))}
          </Menu.Section>
          <Menu.Separator />
          <Menu.Section aria-label={copy.tags[2]}>
            <Menu.Item
              id='delete'
              emphasis='danger'
              shortcut={copy.menu.items[3]?.shortcut}
            >
              {copy.menu.items[3]?.label}
            </Menu.Item>
          </Menu.Section>
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  );
}

export const RealContent: Story = { render: () => <MenuRealContent /> };
