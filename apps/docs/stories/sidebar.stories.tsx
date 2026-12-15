import { AppShell } from '@patricktabar/redrick-react/app-shell';
import { Sidebar } from '@patricktabar/redrick-react/sidebar';
import { IconFile, IconFolder, IconGrid, IconSearch, IconCalendar } from '@patricktabar/redrick-react/icons';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Layout/Sidebar',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = [
  { label: 'Overview', icon: IconGrid },
  { label: 'Documents', icon: IconFile },
  { label: 'Folders', icon: IconFolder },
  { label: 'Calendar', icon: IconCalendar },
  { label: 'Search', icon: IconSearch },
];

function Rail({ initial = false }: { initial?: boolean }) {
  const [collapsed, setCollapsed] = useState(initial);
  return (
    <AppShell.Root style={{ blockSize: 420 }}>
      <Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
        <Sidebar.Section label='Workspace'>
          {ITEMS.map(({ label, icon: Icon }) => (
            <Sidebar.Item
              key={label}
              label={label}
              icon={<Icon />}
              href='#'
            />
          ))}
        </Sidebar.Section>
      </Sidebar.Root>
      <AppShell.Content>
        <p style={{ margin: 24, fontFamily: 'var(--rdk-font-family-body-md)' }}>
          {collapsed ? 'Rail: 60px, every destination still one click away.' : 'Expanded: 264px.'}
        </p>
      </AppShell.Content>
    </AppShell.Root>
  );
}

/**
 * The stories render `Rail`, a component that owns the collapse state, so the extracted source could only
 * ever say `<Rail />`. The rail is the state plus six elements, and that is what a consumer copies.
 */
function railSource(collapsed: boolean): string {
  return `const [collapsed, setCollapsed] = useState(${collapsed});

<AppShell.Root style={{ blockSize: 420 }}>
  <Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
    <Sidebar.Section label='Workspace'>
      <Sidebar.Item label='Overview' icon={<IconGrid />} href='#' />
      <Sidebar.Item label='Documents' icon={<IconFile />} href='#' />
      <Sidebar.Item label='Folders' icon={<IconFolder />} href='#' />
      <Sidebar.Item label='Calendar' icon={<IconCalendar />} href='#' />
      <Sidebar.Item label='Search' icon={<IconSearch />} href='#' />
    </Sidebar.Section>
  </Sidebar.Root>

  <AppShell.Content>
    <p style={{ margin: 24 }}>{collapsed ? 'The rail: 60px.' : 'Expanded: 264px.'}</p>
  </AppShell.Content>
</AppShell.Root>`;
}

/** Expanded and collapsed, side by side: the rail keeps the destinations, not just the icons. */
export const Playground: Story = {
  render: () => <Rail />,
  parameters: { docs: { source: { code: railSource(false) } } },
};

export const Collapsed: Story = {
  render: () => <Rail initial />,
  parameters: { docs: { source: { code: railSource(true) } } },
};
