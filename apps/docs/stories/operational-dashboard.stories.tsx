import { AppShell } from '@patricktabar/redrick-react/app-shell';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Button } from '@patricktabar/redrick-react/button';
import {
  IconAlert,
  IconCalendar,
  IconFile,
  IconGrid,
  IconList,
  IconPackage,
  IconRefresh,
  IconUser,
} from '@patricktabar/redrick-react/icons';
import { InfoState } from '@patricktabar/redrick-react/info-state';
import { MetricsCard } from '@patricktabar/redrick-react/metrics-card';
import { Page } from '@patricktabar/redrick-react/page';
import { Sidebar } from '@patricktabar/redrick-react/sidebar';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Status } from '@patricktabar/redrick-react/status';
import { Table } from '@patricktabar/redrick-react/table';
import { Tabs } from '@patricktabar/redrick-react/tabs';
import { Heading, Text } from '@patricktabar/redrick-react/typography';
import {
  DataTable,
  codeCell,
  dateCell,
  numberCell,
  personCell,
  statusCell,
  titleCell,
  type CellTone,
  type DataTableColumn,
} from '@patricktabar/redrick-data-table';
import type { Meta, StoryObj } from '@storybook/react';
import type { CSSProperties, ReactNode } from 'react';

const meta = {
  title: 'Patterns/Operational dashboard',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type BuildStatus = 'Failed' | 'Slow' | 'Building' | 'Ready';

interface BuildRow {
  id: string;
  service: string;
  status: BuildStatus;
  commit: string;
  owner: { name: string; meta?: string };
  region: string;
  duration: number;
  started: string;
}

const builds: BuildRow[] = [
  {
    id: 'b-4821',
    service: 'checkout-api · production',
    status: 'Failed',
    commit: '9f2c1a4',
    owner: { name: 'Ada Lovelace', meta: 'on-call' },
    region: 'eu-west-1',
    duration: 42_000,
    started: '2027-01-01T14:02:00Z',
  },
  {
    id: 'b-4819',
    service: 'billing-worker · production',
    status: 'Slow',
    commit: '4d81b02',
    owner: { name: 'Grace Hopper' },
    region: 'eu-west-1',
    duration: 118_000,
    started: '2027-01-01T13:48:00Z',
  },
  {
    id: 'b-4814',
    service: 'search-indexer · staging',
    status: 'Failed',
    commit: 'c17e9f3',
    owner: { name: 'Emily Adams' },
    region: 'us-east-1',
    duration: 64_000,
    started: '2027-01-01T13:21:00Z',
  },
  {
    id: 'b-4807',
    service: 'edge-router · production',
    status: 'Building',
    commit: 'b02a7de',
    owner: { name: 'Danilo Ferreira', meta: 'release' },
    region: 'global',
    duration: 22_000,
    started: '2027-01-01T12:56:00Z',
  },
  {
    id: 'b-4798',
    service: 'auth-gateway · production',
    status: 'Failed',
    commit: '7c5d310',
    owner: { name: 'Ada Lovelace' },
    region: 'us-east-1',
    duration: 31_000,
    started: '2027-01-01T12:14:00Z',
  },
  {
    id: 'b-4786',
    service: 'media-transcoder · staging',
    status: 'Slow',
    commit: '1a9e6c8',
    owner: { name: 'Grace Hopper' },
    region: 'eu-central-1',
    duration: 96_000,
    started: '2027-01-01T11:42:00Z',
  },
  {
    id: 'b-4771',
    service: 'ledger-sync · production',
    status: 'Ready',
    commit: '6e0f4b9',
    owner: { name: 'Emily Adams' },
    region: 'eu-west-1',
    duration: 18_000,
    started: '2027-01-01T10:58:00Z',
  },
  {
    id: 'b-4764',
    service: 'notifications · production',
    status: 'Ready',
    commit: '2f7a8d1',
    owner: { name: 'Danilo Ferreira' },
    region: 'us-east-1',
    duration: 15_000,
    started: '2027-01-01T10:26:00Z',
  },
];

const toneFor = (status: BuildStatus): CellTone =>
  status === 'Ready' ? 'success' : status === 'Failed' ? 'danger' : status === 'Slow' ? 'warning' : 'accent';

const buildColumns: DataTableColumn<BuildRow>[] = [
  { accessorKey: 'service', header: 'Build', cell: titleCell, size: 260 },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: statusCell,
    meta: { tone: (value: unknown) => toneFor(value as BuildStatus) },
    size: 110,
  },
  { accessorKey: 'commit', header: 'Commit', cell: codeCell, size: 110 },
  { accessorKey: 'owner', header: 'Owner', cell: personCell, size: 190 },
  { accessorKey: 'region', header: 'Region', cell: codeCell, size: 120 },
  {
    accessorKey: 'duration',
    header: 'Duration',
    cell: numberCell,
    meta: { align: 'end', format: (value: number) => `${Math.round(value / 1000)}s` },
    size: 100,
  },
  { accessorKey: 'started', header: 'Started', cell: dateCell, meta: { dateStyle: 'relative' }, size: 120 },
];

const signatures = [
  { id: 's1', signature: 'ECONNRESET at payment.retry', count: 184, share: '38%', lastSeen: '14:02 UTC' },
  { id: 's2', signature: 'TimeoutError at ledger.post', count: 121, share: '25%', lastSeen: '13:51 UTC' },
  { id: 's3', signature: '429 from search-indexer', count: 74, share: '15%', lastSeen: '13:21 UTC' },
  { id: 's4', signature: 'OOMKilled at media.transcode', count: 43, share: '9%', lastSeen: '11:42 UTC' },
  { id: 's5', signature: 'Other', count: 62, share: '13%', lastSeen: '10:26 UTC' },
];

const routes = [
  { id: 'r1', route: 'POST /v1/checkout', count: 412, share: '44%', lastSeen: '14:02 UTC' },
  { id: 'r2', route: 'POST /v1/webhooks/ledger', count: 208, share: '22%', lastSeen: '13:51 UTC' },
  { id: 'r3', route: 'GET /v1/catalog/search', count: 146, share: '16%', lastSeen: '13:21 UTC' },
  { id: 'r4', route: 'POST /v1/refunds', count: 96, share: '10%', lastSeen: '12:40 UTC' },
  { id: 'r5', route: 'Other routes', count: 72, share: '8%', lastSeen: '10:26 UTC' },
];

const regions = [
  { id: 'g1', region: 'eu-west-1', count: 518, share: '55%', lastSeen: '14:02 UTC' },
  { id: 'g2', region: 'us-east-1', count: 246, share: '26%', lastSeen: '13:48 UTC' },
  { id: 'g3', region: 'eu-central-1', count: 98, share: '10%', lastSeen: '11:42 UTC' },
  { id: 'g4', region: 'ap-south-1', count: 72, share: '8%', lastSeen: '09:14 UTC' },
];

const raisedPanel: CSSProperties = {
  display: 'grid',
  gap: 'var(--rdk-space-300)',
  padding: 'var(--rdk-space-400)',
  border: '1px solid var(--rdk-color-border-subtle)',
  borderRadius: 'var(--rdk-radius-surface)',
  background: 'var(--rdk-color-bg-raised)',
  boxShadow: 'var(--rdk-shadow-surface)',
};

const surfacePanel: CSSProperties = {
  display: 'grid',
  gap: 'var(--rdk-space-300)',
  padding: 'var(--rdk-space-400)',
  border: '1px solid var(--rdk-color-border-subtle)',
  borderRadius: 'var(--rdk-radius-surface)',
  background: 'var(--rdk-color-bg-surface)',
};

const mutedCell: CSSProperties = {
  color: 'var(--rdk-color-fg-muted)',
  fontFamily: 'var(--rdk-font-family-body-sm)',
  fontSize: 'var(--rdk-font-size-body-sm)',
};

const numericCell: CSSProperties = {
  fontFamily: 'var(--rdk-font-family-body-sm)',
  fontSize: 'var(--rdk-font-size-body-sm)',
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'end',
};

const monoCell: CSSProperties = {
  fontFamily: 'var(--rdk-font-family-code)',
  fontSize: 'var(--rdk-font-size-body-sm)',
  color: 'var(--rdk-color-fg-default)',
};

function KpiStrip({
  loading = false,
  mode = 'exception',
}: {
  loading?: boolean;
  mode?: 'exception' | 'healthy' | 'empty';
}) {
  if (loading) {
    return (
      <div
        aria-busy='true'
        style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-300)' }}
      >
        {[2, 1, 1, 1].map((weight, index) => (
          <div
            key={index}
            style={{ ...surfacePanel, flex: `${weight} 1 calc(${weight === 2 ? 260 : 170}px * var(--rdk-scale-space))` }}
          >
            <Skeleton lines={3} />
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'empty') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-300)' }}>
        {['Error rate', 'p95 latency', 'Build queue', 'Failed builds'].map((label, index) => (
          <MetricsCard
            key={label}
            label={label}
            value='—'
            comparison='No data yet'
            style={{ flex: `${index === 0 ? 2 : 1} 1 calc(${index === 0 ? 260 : 170}px * var(--rdk-scale-space))` }}
          />
        ))}
      </div>
    );
  }

  if (mode === 'healthy') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-300)' }}>
        <MetricsCard
          label='Error rate'
          value='0.08'
          unit='%'
          delta={{ value: '−0.04 pt', tone: 'success', direction: 'down' }}
          comparison='vs. 7 days ago · 30 min window'
          style={{ flex: '2 1 calc(260px * var(--rdk-scale-space))' }}
        >
          <Text
            as='span'
            size='label-sm'
            tone='muted'
          >
            SLO 0.50% · 592 failed requests
          </Text>
        </MetricsCard>
        <MetricsCard
          label='p95 latency'
          value='212'
          unit='ms'
          delta={{ value: '−12 ms', tone: 'success', direction: 'down' }}
          comparison='vs. 7 days ago'
          style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
        />
        <MetricsCard
          label='Build queue'
          value='42'
          unit='jobs'
          delta={{ value: '−18', tone: 'success', direction: 'down' }}
          comparison='vs. 1 hour ago'
          style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
        />
        <MetricsCard
          label='Failed builds'
          value='0'
          unit='today'
          delta={{ value: '−2', tone: 'success', direction: 'down' }}
          comparison='vs. same hour yesterday'
          style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-300)' }}>
      <MetricsCard
        label='Error rate'
        value='0.42'
        unit='%'
        delta={{ value: '+0.18 pt', tone: 'warning', direction: 'up' }}
        comparison='vs. 7 days ago · 30 min window'
        style={{ flex: '2 1 calc(260px * var(--rdk-scale-space))' }}
      >
        <Text
          as='span'
          size='label-sm'
          tone='muted'
        >
          SLO 0.50% · 3,118 failed requests
        </Text>
      </MetricsCard>
      <MetricsCard
        label='p95 latency'
        value='248'
        unit='ms'
        delta={{ value: '−18 ms', tone: 'success', direction: 'down' }}
        comparison='vs. 7 days ago'
        style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
      />
      <MetricsCard
        label='Build queue'
        value='1,284'
        unit='jobs'
        delta={{ value: '+312', tone: 'warning', direction: 'up' }}
        comparison='vs. 1 hour ago'
        style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
      />
      <MetricsCard
        label='Failed builds'
        value='7'
        unit='today'
        delta={{ value: '+3', tone: 'danger', direction: 'up' }}
        comparison='vs. same hour yesterday'
        style={{ flex: '1 1 calc(170px * var(--rdk-scale-space))' }}
      />
    </div>
  );
}

function InsightTable({
  rows,
  firstColumn,
  firstHeader,
}: {
  rows: { id: string; [key: string]: string | number }[];
  firstColumn: string;
  firstHeader: string;
}) {
  return (
    <Table.Root aria-label={firstHeader}>
      <Table.Header>
        <Table.Column isRowHeader>{firstHeader}</Table.Column>
        <Table.Column style={{ textAlign: 'end' }}>Count</Table.Column>
        <Table.Column style={{ textAlign: 'end' }}>Share</Table.Column>
        <Table.Column>Last seen</Table.Column>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row
            key={row.id}
            id={row.id}
          >
            <Table.Cell>
              <span style={firstColumn === 'Signature' ? monoCell : undefined}>{row[firstColumn]}</span>
            </Table.Cell>
            <Table.Cell style={numericCell}>{row.count}</Table.Cell>
            <Table.Cell style={numericCell}>{row.share}</Table.Cell>
            <Table.Cell style={mutedCell}>{row.lastSeen}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

function InsightPanel({ loading = false, empty = false }: { loading?: boolean; empty?: boolean }) {
  if (loading) {
    return (
      <section
        aria-busy='true'
        style={raisedPanel}
      >
        <Skeleton
          width='calc(180px * var(--rdk-scale-space))'
          height='calc(18px * var(--rdk-scale-space))'
        />
        <Skeleton lines={5} />
      </section>
    );
  }

  if (empty) {
    return (
      <section
        aria-labelledby='failure-signatures-title'
        style={raisedPanel}
      >
        <Heading
          level={2}
          size='title-sm'
          id='failure-signatures-title'
        >
          Failure signatures
        </Heading>
        <InfoState
          size='sm'
          title='No failure signatures yet'
          description='Signatures appear after the first build reports an error in this environment.'
        />
      </section>
    );
  }

  return (
    <section
      aria-labelledby='failure-signatures-title'
      style={raisedPanel}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 'var(--rdk-space-200)',
        }}
      >
        <Heading
          level={2}
          size='title-sm'
          id='failure-signatures-title'
        >
          Failure signatures
        </Heading>
        <Text
          as='span'
          size='label-sm'
          tone='muted'
        >
          last 24 hours · eu-west-1 · all services
        </Text>
      </div>
      <Tabs.Root
        defaultSelectedKey='errors'
        variant='line'
        size='sm'
      >
        <Tabs.List aria-label='Insight views'>
          <Tabs.Tab id='errors'>By error</Tabs.Tab>
          <Tabs.Tab id='routes'>By route</Tabs.Tab>
          <Tabs.Tab id='regions'>By region</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='errors'>
          <InsightTable
            rows={signatures}
            firstColumn='signature'
            firstHeader='Signature'
          />
        </Tabs.Panel>
        <Tabs.Panel id='routes'>
          <InsightTable
            rows={routes}
            firstColumn='route'
            firstHeader='Route'
          />
        </Tabs.Panel>
        <Tabs.Panel id='regions'>
          <InsightTable
            rows={regions}
            firstColumn='region'
            firstHeader='Region'
          />
        </Tabs.Panel>
      </Tabs.Root>
    </section>
  );
}

function PrimaryList({ loading = false }: { loading?: boolean }) {
  if (loading) {
    return (
      <div
        aria-busy='true'
        style={surfacePanel}
      >
        <Skeleton
          width='calc(220px * var(--rdk-scale-space))'
          height='calc(18px * var(--rdk-scale-space))'
        />
        <Skeleton lines={7} />
      </div>
    );
  }

  return (
    <div style={surfacePanel}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 'var(--rdk-space-200)',
        }}
      >
        <Heading
          level={2}
          size='title-sm'
        >
          Builds needing attention
        </Heading>
        <Text
          as='span'
          size='label-sm'
          tone='muted'
        >
          8 of 64 builds · last 6 hours
        </Text>
      </div>
      <DataTable
        label='Builds needing attention'
        data={builds}
        columns={buildColumns}
        rowHeaderColumn='service'
        selectionMode='multiple'
        getRowId={(row: BuildRow) => row.id}
      />
    </div>
  );
}

function DashboardShell({
  children,
  headerStatus,
  metadata,
  actions,
}: {
  children: ReactNode;
  headerStatus: ReactNode;
  metadata: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div style={{ blockSize: '100dvh' }}>
      <AppShell.Root>
        <Sidebar.Root
          label='Primary'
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
            />
            <Sidebar.Item
              href='/deployments'
              icon={<IconList />}
              label='Deployments'
              isCurrent
              trailing={<Badge size='2xs'>12</Badge>}
            />
            <Sidebar.Item
              href='/incidents'
              icon={<IconAlert />}
              label='Incidents'
              trailing={<Badge size='2xs' tone='danger'>3</Badge>}
            />
            <Sidebar.Item
              href='/queue'
              icon={<IconPackage />}
              label='Build queue'
            />
            <Sidebar.Item
              href='/logs'
              icon={<IconFile />}
              label='Logs'
            />
          </Sidebar.Section>
          <Sidebar.Section label='On-call'>
            <Sidebar.Item
              href='/schedule'
              icon={<IconCalendar />}
              label='Schedule'
            />
          </Sidebar.Section>
        </Sidebar.Root>
        <AppShell.Header>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--rdk-space-200)',
              fontFamily: 'var(--rdk-font-family-label-md)',
              fontSize: 'var(--rdk-font-size-label-md)',
              color: 'var(--rdk-color-fg-default)',
            }}
          >
            Relay
            <Badge
              size='xs'
              emphasis='outline'
            >
              production
            </Badge>
          </span>
          <span style={{ marginInlineStart: 'auto' }}>{headerStatus}</span>
          <Button
            emphasis='outline'
            size='sm'
          >
            Runbook
          </Button>
        </AppShell.Header>
        <AppShell.Content>
          <Page.Root width='wide'>
            <Page.Header
              eyebrow='Operations'
              title='Deployments'
              description='Build health, queue depth and failure signatures across every production and staging service.'
              metadata={metadata}
              actions={actions}
            />
            <Page.Content layout='stack'>{children}</Page.Content>
          </Page.Root>
        </AppShell.Content>
      </AppShell.Root>
    </div>
  );
}

function DashboardComposition({
  state = 'ready',
}: {
  state?: 'ready' | 'healthy' | 'loading' | 'empty' | 'error';
}) {
  const loading = state === 'loading';
  const healthy = state === 'healthy';
  const empty = state === 'empty';

  const headerTone =
    state === 'error' ? 'danger' : healthy ? 'success' : empty ? 'neutral' : loading ? 'neutral' : 'warning';
  const headerLabel =
    state === 'error'
      ? 'Telemetry delayed'
      : healthy
        ? 'Production healthy'
        : empty
          ? 'No deployments yet'
          : loading
            ? 'Refreshing telemetry'
            : '3 builds failing';

  return (
    <DashboardShell
      headerStatus={
        <Status
          tone={headerTone}
          label={headerLabel}
          size='sm'
        />
      }
      metadata={
        <>
          <Status
            tone={headerTone}
            pulse={state === 'ready' || state === 'error'}
          >
            {headerLabel}
          </Status>
          <Status
            size='sm'
            tone='neutral'
          >
            {empty ? 'Waiting for the first deployment' : 'Last 30 minutes · eu-west-1'}
          </Status>
        </>
      }
      actions={
        <>
          <Button
            emphasis='outline'
            size='sm'
          >
            Time range
          </Button>
          <Button
            emphasis='solid'
            size='sm'
            startIcon={<IconRefresh />}
            isDisabled={empty}
          >
            Roll back latest
          </Button>
        </>
      }
    >
      {state === 'error' ? (
        <Banner
          tone='danger'
          title='Telemetry is delayed by 14 minutes'
          action={
            <Button
              emphasis='outline'
              size='sm'
            >
              Retry
            </Button>
          }
        >
          Build and error metrics are showing the last known good window. Do not use these numbers to
          decide whether to promote a release.
        </Banner>
      ) : state === 'ready' ? (
        <Banner
          tone='warning'
          title='Queue depth is above the 1,000-job threshold in eu-west-1'
          action={
            <Button
              emphasis='outline'
              size='sm'
            >
              Open queue
            </Button>
          }
        >
          Three workers are retrying payment events. The oldest queued job is 11 minutes old.
        </Banner>
      ) : null}

      <KpiStrip
        loading={loading}
        mode={empty ? 'empty' : healthy ? 'healthy' : 'exception'}
      />

      {empty ? (
        <div style={surfacePanel}>
          <Heading
            level={2}
            size='title-sm'
          >
            Builds needing attention
          </Heading>
          <InfoState
            tone='neutral'
            title='No deployments yet'
            description='Connect a repository and push to main; builds will appear here with status, duration and owner.'
            actions={
              <Button
                emphasis='solid'
                size='sm'
              >
                Connect repository
              </Button>
            }
          />
        </div>
      ) : state === 'error' ? (
        <div style={surfacePanel}>
          <InfoState
            tone='danger'
            title='Build health could not be loaded'
            description='The telemetry query timed out before it reached the eu-west-1 cluster. Retry in a moment, or open the incident runbook.'
            actions={
              <>
                <Button
                  emphasis='solid'
                  size='sm'
                >
                  Retry
                </Button>
                <Button
                  emphasis='ghost'
                  size='sm'
                >
                  Open runbook
                </Button>
              </>
            }
          />
        </div>
      ) : healthy ? (
        <div style={surfacePanel}>
          <Heading
            level={2}
            size='title-sm'
          >
            Builds needing attention
          </Heading>
          <InfoState
            tone='success'
            title='Nothing needs attention'
            description='Every build in production and staging passed its checks in the last 6 hours.'
            actions={
              <Button
                emphasis='outline'
                size='sm'
              >
                View all deployments
              </Button>
            }
          />
        </div>
      ) : (
        <PrimaryList loading={loading} />
      )}

      <InsightPanel
        loading={loading}
        empty={empty}
      />
    </DashboardShell>
  );
}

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
        <DashboardComposition />
      </div>
    </div>
  ),
};
