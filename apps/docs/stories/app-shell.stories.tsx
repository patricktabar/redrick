import { AppShell } from '@patricktabar/redrick-react/app-shell';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import {
  IconCalendar,
  IconFile,
  IconFolder,
  IconGrid,
  IconList,
  IconSearch,
  IconSidebar,
  IconUser,
} from '@patricktabar/redrick-react/icons';
import { Sidebar, type SidebarRootProps } from '@patricktabar/redrick-react/sidebar';
import { Status } from '@patricktabar/redrick-react/status';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Layout/AppShell',
  component: AppShell.Root,
  parameters: { layout: 'fullscreen' },
  args: { children: null },
} satisfies Meta<typeof AppShell.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const STORAGE_KEY = 'redrick.storybook.sidebar-collapsed';

type NavProps = Pick<SidebarRootProps, 'collapsed' | 'defaultCollapsed' | 'onCollapsedChange' | 'tone'>;

const navigation = (props: NavProps = {}) => (
  <Sidebar.Root
    label='Primary'
    {...props}
    footer={
      <Sidebar.Item
        href='/settings'
        icon={<IconUser />}
        label='Ada Lovelace'
      />
    }
  >
    <Sidebar.Section label='Workspace'>
      <Sidebar.Item
        href='/overview'
        icon={<IconGrid />}
        label='Overview'
        isCurrent
      />
      <Sidebar.Item
        href='/deployments'
        icon={<IconList />}
        label='Deployments'
        trailing={<Badge size='2xs'>12</Badge>}
      />
      <Sidebar.Item
        href='/files'
        icon={<IconFile />}
        label='Files'
      />
      <Sidebar.Group
        label='Account'
        icon={<IconFolder />}
      >
        <Sidebar.Item
          href='/account/profile'
          icon={<IconUser />}
          label='Profile'
        />
        <Sidebar.Item
          href='/account/billing'
          icon={<IconCalendar />}
          label='Billing'
        />
      </Sidebar.Group>
    </Sidebar.Section>
    <Sidebar.Section label='Recent'>
      <Sidebar.Item
        href='/apollo'
        icon={<IconFile />}
        label='Apollo'
      />
      <Sidebar.Item
        href='/comet'
        icon={<IconFile />}
        label='Comet'
      />
    </Sidebar.Section>
  </Sidebar.Root>
);

const content = (
  <>
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-400)' }}>
      <Button emphasis='ghost'>
        <IconSearch />
      </Button>
      <span style={{ marginInlineEnd: 'auto' }}>
        <Status
          tone='success'
          label='Production healthy'
        />
      </span>
      <Button emphasis='outline'>Settings</Button>
      <Button>New deployment</Button>
    </div>
    <p
      style={{
        maxInlineSize: 'calc(520px * var(--rdk-scale-space))',
        color: 'var(--rdk-color-fg-muted)',
        fontFamily: 'var(--rdk-font-family-body-md)',
        fontSize: 'var(--rdk-font-size-body-md)',
      }}
    >
      The rail is 264px open and 60px closed. Collapsing hides the labels but keeps every destination one click away;
      the tooltip carries the word the icon loses.
    </p>
  </>
);

/**
 * The app owns the collapse state and writes it down. Passing `collapsed` and `onCollapsedChange` is the
 * whole contract — the shell never stores anything itself.
 */
function PersistentShell() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return globalThis.localStorage?.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const change = (next: boolean) => {
    setCollapsed(next);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, String(next));
    } catch {
      /* a private window still collapses; it just forgets */
    }
  };

  return (
    <div style={{ blockSize: '100dvh' }}>
      <AppShell.Root>
        {navigation({ collapsed, onCollapsedChange: change })}
        <AppShell.Header>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--rdk-font-family-headline-sm)',
              fontSize: 'var(--rdk-font-size-headline-sm)',
            }}
          >
            Deployments
          </h1>
        </AppShell.Header>
        <AppShell.Content>{content}</AppShell.Content>
      </AppShell.Root>
    </div>
  );
}

export const Playground: Story = {
  render: () => <PersistentShell />,
};

/** Collapsed on first paint: the rail every destination survives. */
export const Rail: Story = {
  render: () => (
    <div style={{ blockSize: '100dvh' }}>
      <AppShell.Root>
        {navigation({ defaultCollapsed: true })}
        <AppShell.Header>
          <h1 style={{ margin: 0 }}>Rail</h1>
        </AppShell.Header>
        <AppShell.Content>{content}</AppShell.Content>
      </AppShell.Root>
    </div>
  ),
};

/** A shell inside a 560px pane: the breakpoint is the shell's own width, so navigation becomes a sheet. */
export const Narrow: Story = {
  render: () => (
    <div
      style={{
        blockSize: '100dvh',
        display: 'flex',
        justifyContent: 'center',
        padding: 'var(--rdk-space-600)',
      }}
    >
      <div
        style={{
          inlineSize: 'calc(560px * var(--rdk-scale-space))',
          blockSize: '100%',
          overflow: 'hidden',
          border: '1px solid var(--rdk-color-border-default)',
          borderRadius: 'var(--rdk-radius-surface)',
        }}
      >
        <AppShell.Root>
          {navigation()}
          <AppShell.Header>
            <h1 style={{ margin: 0 }}>Project</h1>
          </AppShell.Header>
          <AppShell.Content>{content}</AppShell.Content>
        </AppShell.Root>
      </div>
    </div>
  ),
};

/** The three surfaces side by side. `glass` is absent on purpose: it is opt-in, and it needs a backdrop. */
export const Tones: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 'var(--rdk-space-400)',
        blockSize: '100dvh',
        padding: 'var(--rdk-space-400)',
      }}
    >
      {(['sunken', 'raised', 'plain'] as const).map((tone) => (
        <div
          key={tone}
          style={{
            flex: '1 1 0',
            minInlineSize: 0,
            overflow: 'hidden',
            border: '1px solid var(--rdk-color-border-subtle)',
            borderRadius: 'var(--rdk-radius-surface)',
          }}
        >
          <AppShell.Root>
            {navigation({ tone })}
            <AppShell.Header>
              <h1 style={{ margin: 0, fontSize: 'var(--rdk-font-size-title-md)' }}>{tone}</h1>
            </AppShell.Header>
            <AppShell.Content>
              <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>Same content, a different edge.</p>
            </AppShell.Content>
          </AppShell.Root>
        </div>
      ))}
    </div>
  ),
};

/** The toggle in place, expanded and collapsed, for the anatomy table. */
export const TogglePositions: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-600)', padding: 'var(--rdk-space-600)' }}>
      {[false, true].map((collapsed) => (
        <div
          key={String(collapsed)}
          style={{ blockSize: 'calc(320px * var(--rdk-scale-space))' }}
        >
          <Sidebar.Root
            label={collapsed ? 'Collapsed example' : 'Expanded example'}
            defaultCollapsed={collapsed}
          >
            <Sidebar.Section label='Workspace'>
              <Sidebar.Item
                href='/overview'
                icon={<IconSidebar />}
                label='Overview'
              />
            </Sidebar.Section>
          </Sidebar.Root>
        </div>
      ))}
    </div>
  ),
};
