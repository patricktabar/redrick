import { NavTabs } from '@patricktabar/redrick-react/tabs-nav';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Navigation/NavTabs', component: NavTabs.Root } satisfies Meta<typeof NavTabs.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <NavTabs.Root aria-label='Stato'>
      <NavTabs.Link
        href='/jobs'
        current
      >
        Attive
      </NavTabs.Link>
      <NavTabs.Link href='/jobs?stato=storico'>Storicizzate</NavTabs.Link>
      <NavTabs.Link href='/jobs?stato=archiviate'>Archiviate</NavTabs.Link>
    </NavTabs.Root>
  ),
};

/** Sizes follow the control ladder of Tabs: sm/md/lg. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <NavTabs.Root
          key={size}
          size={size}
          aria-label={`${size} navigation tabs`}
        >
          <NavTabs.Link
            href='/jobs'
            current
          >
            Attive
          </NavTabs.Link>
          <NavTabs.Link href='/jobs?stato=storico'>Storicizzate</NavTabs.Link>
        </NavTabs.Root>
      ))}
    </div>
  ),
};
