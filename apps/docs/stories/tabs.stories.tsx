import { Tabs } from '@patricktabar/redrick-react/tabs';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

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

/** Arrow keys move focus; Enter selects. For tabs whose panel does work when it opens. */
export const ManualActivation: Story = {
  render: () => (
    <Tabs.Root
      defaultSelectedKey='usage'
      keyboardActivation='manual'
    >
      <Tabs.List aria-label='Billing'>
        <Tabs.Tab id='usage'>Usage</Tabs.Tab>
        <Tabs.Tab id='invoices'>Invoices</Tabs.Tab>
        <Tabs.Tab id='payment'>Payment method</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id='usage'>Requests this month.</Tabs.Panel>
      <Tabs.Panel id='invoices'>Invoices and receipts.</Tabs.Panel>
      <Tabs.Panel id='payment'>Card on file.</Tabs.Panel>
    </Tabs.Root>
  ),
};

/** Vertical: the indicator moves to the side and the panels sit beside the list. */
export const Vertical: Story = {
  render: () => (
    <Tabs.Root
      orientation='vertical'
      defaultSelectedKey='general'
    >
      <Tabs.List aria-label='Settings'>
        <Tabs.Tab id='general'>General</Tabs.Tab>
        <Tabs.Tab id='members'>Members</Tabs.Tab>
        <Tabs.Tab id='billing'>Billing</Tabs.Tab>
        <Tabs.Tab id='danger'>Danger</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id='general'>Workspace name, region and time zone.</Tabs.Panel>
      <Tabs.Panel id='members'>Who can see and deploy.</Tabs.Panel>
      <Tabs.Panel id='billing'>Plan, seats and invoices.</Tabs.Panel>
      <Tabs.Panel id='danger'>Transfer ownership or delete.</Tabs.Panel>
    </Tabs.Root>
  ),
};

/** Too many tabs for the width: the list scrolls and a "More" menu jumps to any of them. */
export const Overflow: Story = {
  render: () => (
    <div style={{ maxInlineSize: 320, border: '1px dashed var(--rdk-color-border-subtle)', padding: 12 }}>
      <Tabs.Root defaultSelectedKey='overview'>
        <Tabs.List
          aria-label='Sections'
          moreLabel='More sections'
        >
          <Tabs.Tab id='overview'>Overview</Tabs.Tab>
          <Tabs.Tab id='activity'>Activity</Tabs.Tab>
          <Tabs.Tab id='deployments'>Deployments</Tabs.Tab>
          <Tabs.Tab id='analytics'>Analytics</Tabs.Tab>
          <Tabs.Tab id='settings'>Settings</Tabs.Tab>
          <Tabs.Tab id='members'>Members</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='overview'>Everything at a glance.</Tabs.Panel>
        <Tabs.Panel id='activity'>Recent changes.</Tabs.Panel>
        <Tabs.Panel id='deployments'>Builds and releases.</Tabs.Panel>
        <Tabs.Panel id='analytics'>Traffic and errors.</Tabs.Panel>
        <Tabs.Panel id='settings'>Name and visibility.</Tabs.Panel>
        <Tabs.Panel id='members'>Who has access.</Tabs.Panel>
      </Tabs.Root>
    </div>
  ),
};

/** Three variants: the line slides, the other two fill the selected tab instead. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-600)' }}>
      {(['line', 'enclosed', 'soft'] as const).map((variant) => (
        <Tabs.Root
          key={variant}
          variant={variant}
          defaultSelectedKey='members'
        >
          <Tabs.List aria-label={`${variant} tabs`}>
            <Tabs.Tab id='members'>Members</Tabs.Tab>
            <Tabs.Tab id='projects'>Projects</Tabs.Tab>
            <Tabs.Tab id='settings'>Settings</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel id='members'>Manage your team members.</Tabs.Panel>
          <Tabs.Panel id='projects'>Everything you shipped.</Tabs.Panel>
          <Tabs.Panel id='settings'>Name, visibility, actions.</Tabs.Panel>
        </Tabs.Root>
      ))}
    </div>
  ),
};

/** Sizes follow the control ladder: sm/md/lg. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Tabs.Root
          key={size}
          size={size}
          defaultSelectedKey='a'
        >
          <Tabs.List aria-label={`${size} tabs`}>
            <Tabs.Tab id='a'>Overview</Tabs.Tab>
            <Tabs.Tab id='b'>Activity</Tabs.Tab>
          </Tabs.List>
        </Tabs.Root>
      ))}
    </div>
  ),
};

/** Four sections with Italian labels, one of them long enough to change the tab strip. */
function TabsRealContent() {
  const copy = useRealCopy();
  return (
    <Tabs.Root defaultSelectedKey={copy.tabs.items[0]?.id ?? 'quote'}>
      <Tabs.List aria-label={copy.tabs.label}>
        {copy.tabs.items.map((item) => (
          <Tabs.Tab
            key={item.id}
            id={item.id}
          >
            {item.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {copy.tabs.items.map((item) => (
        <Tabs.Panel
          key={item.id}
          id={item.id}
        >
          {item.body}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}

export const RealContent: Story = { render: () => <TabsRealContent /> };
