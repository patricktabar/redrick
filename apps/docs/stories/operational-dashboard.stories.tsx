import { DashboardComposition } from '@patricktabar/redrick-compositions';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Patterns/Operational dashboard',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const dashboardSource = `<AppShell.Root>
  <Sidebar.Root label='Primary'>…</Sidebar.Root>
  <AppShell.Header>…</AppShell.Header>
  <AppShell.Content>
    <Page.Root width='wide'>
      <Page.Header title='Deployments' metadata={<Status tone='warning'>3 builds failing</Status>} />
      <Page.Content>
        <Banner tone='warning' title='Queue depth is above the 1,000-job threshold'>…</Banner>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-300)' }}>
          <MetricsCard label='Error rate' value='0.42' unit='%' comparison='vs. 7 days ago' />
          <MetricsCard label='p95 latency' value='248' unit='ms' comparison='vs. 7 days ago' />
        </div>
        <DataTable label='Builds needing attention' data={builds} columns={buildColumns} />
        <section style={{ background: 'var(--rdk-color-bg-raised)', boxShadow: 'var(--rdk-shadow-surface)' }}>
          <Tabs.Root defaultSelectedKey='errors'>…</Tabs.Root>
        </section>
      </Page.Content>
    </Page.Root>
  </AppShell.Content>
</AppShell.Root>`;

export const OperationalDashboard: Story = {
  render: () => <DashboardComposition />,
  parameters: { docs: { source: { code: dashboardSource } } },
};

export const Healthy: Story = {
  render: () => <DashboardComposition state='healthy' />,
};

export const Loading: Story = {
  render: () => <DashboardComposition state='loading' />,
};

export const Empty: Story = {
  render: () => <DashboardComposition state='empty' />,
};

export const Error: Story = {
  render: () => <DashboardComposition state='error' />,
};

/** The shell at 620px: the rail becomes a sheet and the KPI strip wraps without changing type. */
export const Narrow: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        padding: 'var(--rdk-space-400)',
        background: 'var(--rdk-color-bg-canvas)',
      }}
    >
      <div
        style={{
          inlineSize: 'calc(620px * var(--rdk-scale-space))',
          blockSize: 'calc(720px * var(--rdk-scale-space))',
          overflow: 'hidden',
          border: '1px solid var(--rdk-color-border-default)',
          borderRadius: 'var(--rdk-radius-surface)',
        }}
      >
        <DashboardComposition height='100%' />
      </div>
    </div>
  ),
};
