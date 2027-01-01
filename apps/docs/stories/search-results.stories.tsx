import { Badge } from '@patricktabar/redrick-react/badge';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Button } from '@patricktabar/redrick-react/button';
import { Filter, type FilterField, type FilterValue } from '@patricktabar/redrick-react/filter';
import { IconAlert, IconSearch } from '@patricktabar/redrick-react/icons';
import { InfoState } from '@patricktabar/redrick-react/info-state';
import { Page } from '@patricktabar/redrick-react/page';
import { Pagination } from '@patricktabar/redrick-react/pagination';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { SelectPanel } from '@patricktabar/redrick-react/select-panel';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Status } from '@patricktabar/redrick-react/status';
import { Table } from '@patricktabar/redrick-react/table';
import { Highlight, Text } from '@patricktabar/redrick-react/typography';
import type { Meta, StoryObj } from '@storybook/react';
import { useState, type CSSProperties, type ReactNode } from 'react';

const meta = {
  title: 'Patterns/Search and results',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type IncidentStatus = 'Open' | 'Investigating' | 'Mitigated';

interface IncidentResult {
  id: string;
  title: string;
  snippet: string;
  status: IncidentStatus;
  service: string;
  owner: string;
  opened: string;
  severity: string;
  severityTone: 'danger' | 'warning' | 'neutral';
}

const results: IncidentResult[] = [
  {
    id: 'INC-4821',
    title: 'Checkout timeout after payment retry',
    snippet:
      'EU-West-1 checkout-api p99 crossed 2s at 14:02 UTC; 412 payment attempts timed out before the gateway retry window closed.',
    status: 'Open',
    service: 'checkout-api',
    owner: 'Ada Lovelace',
    opened: '14:02 UTC',
    severity: 'SEV-2',
    severityTone: 'danger',
  },
  {
    id: 'INC-4817',
    title: 'Webhook delivery timeout to ledger-sync',
    snippet:
      'Ledger webhooks queued behind a slow consumer. The oldest unacknowledged delivery is 9 minutes old.',
    status: 'Investigating',
    service: 'ledger-sync',
    owner: 'Grace Hopper',
    opened: '13:51 UTC',
    severity: 'SEV-2',
    severityTone: 'danger',
  },
  {
    id: 'INC-4809',
    title: 'Search index timeout during catalog reindex',
    snippet:
      'The indexer hit the 30s timeout on shard 4 and retried twice. Catalog search is serving stale results.',
    status: 'Investigating',
    service: 'search-indexer',
    owner: 'Emily Adams',
    opened: '13:21 UTC',
    severity: 'SEV-3',
    severityTone: 'warning',
  },
  {
    id: 'INC-4798',
    title: 'Auth token refresh timeout on mobile',
    snippet:
      'Token refresh calls from iOS are timing out after 8s. Sessions expire before the retry completes.',
    status: 'Open',
    service: 'auth-gateway',
    owner: 'Ada Lovelace',
    opened: '12:14 UTC',
    severity: 'SEV-2',
    severityTone: 'danger',
  },
  {
    id: 'INC-4784',
    title: 'Checkout timeout spike after release 2027.1.4',
    snippet:
      'The release widened the retry window for card payments. Checkout timeout rate rose from 0.1% to 0.4%.',
    status: 'Mitigated',
    service: 'checkout-api',
    owner: 'Danilo Ferreira',
    opened: '11:32 UTC',
    severity: 'SEV-3',
    severityTone: 'warning',
  },
  {
    id: 'INC-4779',
    title: 'Refund queue timeout in billing worker',
    snippet:
      'Refund jobs waited longer than 60s in the queue. No refunds were lost; the backlog drained at 11:10 UTC.',
    status: 'Mitigated',
    service: 'billing-worker',
    owner: 'Grace Hopper',
    opened: '10:48 UTC',
    severity: 'SEV-3',
    severityTone: 'warning',
  },
  {
    id: 'INC-4765',
    title: 'CDN origin timeout for static assets',
    snippet:
      'Origin fetches timed out for 2.3% of requests in ap-south-1. Cached assets stayed available.',
    status: 'Mitigated',
    service: 'edge-router',
    owner: 'Emily Adams',
    opened: '09:14 UTC',
    severity: 'SEV-4',
    severityTone: 'neutral',
  },
  {
    id: 'INC-4752',
    title: 'Payment provider timeout during maintenance',
    snippet:
      'The provider maintenance window closed at 08:40 UTC. Retries completed and no duplicate charges were recorded.',
    status: 'Mitigated',
    service: 'checkout-api',
    owner: 'Ada Lovelace',
    opened: '08:12 UTC',
    severity: 'SEV-4',
    severityTone: 'neutral',
  },
];

const incidentFields: FilterField[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'status',
    options: [
      { id: 'open', label: 'Open', tone: 'danger' },
      { id: 'investigating', label: 'Investigating', tone: 'warning' },
      { id: 'mitigated', label: 'Mitigated', tone: 'success' },
    ],
  },
  {
    id: 'service',
    label: 'Service',
    type: 'select',
    options: [
      { id: 'checkout-api', label: 'checkout-api' },
      { id: 'ledger-sync', label: 'ledger-sync' },
      { id: 'search-indexer', label: 'search-indexer' },
      { id: 'auth-gateway', label: 'auth-gateway' },
    ],
  },
  {
    id: 'severity',
    label: 'Severity',
    type: 'select',
    options: [
      { id: 'SEV-2', label: 'SEV-2' },
      { id: 'SEV-3', label: 'SEV-3' },
      { id: 'SEV-4', label: 'SEV-4' },
    ],
  },
  {
    id: 'owner',
    label: 'Owner',
    type: 'person',
    options: [
      { id: 'ada', label: 'Ada Lovelace', group: 'On-call', description: 'Platform' },
      { id: 'grace', label: 'Grace Hopper', group: 'On-call', description: 'Payments' },
      { id: 'emily', label: 'Emily Adams', group: 'On-call', description: 'Search' },
      { id: 'danilo', label: 'Danilo Ferreira', group: 'On-call', description: 'Release' },
    ],
  },
  { id: 'opened', label: 'Opened', type: 'date' },
  {
    id: 'labels',
    label: 'Labels',
    type: 'multiselect',
    options: [
      { id: 'billing', label: 'billing', group: 'Labels' },
      { id: 'checkout', label: 'checkout', group: 'Labels' },
      { id: 'customer-impact', label: 'customer-impact', group: 'Labels' },
      { id: 'regression', label: 'regression', group: 'Labels' },
      { id: 'timeout', label: 'timeout', group: 'Labels' },
    ],
  },
];

const labelItems = [
  { id: 'checkout', label: 'checkout', description: 'Checkout flow', group: 'Labels' },
  { id: 'customer-impact', label: 'customer-impact', description: 'Affects paying customers', group: 'Labels' },
  { id: 'billing', label: 'billing', description: 'Billing and invoices', group: 'Labels' },
  { id: 'regression', label: 'regression', description: 'Worked in an earlier release', group: 'Labels' },
  { id: 'timeout', label: 'timeout', description: 'Latency exceeded the SLO', group: 'Labels' },
];

const initialFilter: FilterValue = {
  combinator: 'and',
  rules: [
    { field: 'status', operator: 'is', value: 'open' },
    { field: 'service', operator: 'is', value: 'checkout-api' },
  ],
};

const floatingHeader: CSSProperties = {
  position: 'sticky',
  insetBlockStart: 0,
  zIndex: 'var(--rdk-z-index-sticky)',
  display: 'flex',
  justifyContent: 'center',
  padding: 'var(--rdk-space-300) var(--rdk-space-400)',
};

const resultsPanel: CSSProperties = {
  border: '1px solid var(--rdk-color-border-subtle)',
  borderRadius: 'var(--rdk-radius-surface)',
  background: 'var(--rdk-color-bg-surface)',
  overflow: 'hidden',
};

const mutedText: CSSProperties = {
  color: 'var(--rdk-color-fg-muted)',
  fontFamily: 'var(--rdk-font-family-body-sm)',
  fontSize: 'var(--rdk-font-size-body-sm)',
};

const statusTone = (status: IncidentStatus): 'danger' | 'warning' | 'success' =>
  status === 'Open' ? 'danger' : status === 'Investigating' ? 'warning' : 'success';

function ResultsTable() {
  return (
    <div style={resultsPanel}>
      <Table.Root aria-label='Incident search results'>
        <Table.Header>
          <Table.Column isRowHeader>Incident</Table.Column>
          <Table.Column>Status</Table.Column>
          <Table.Column>Service</Table.Column>
          <Table.Column>Owner</Table.Column>
          <Table.Column>Opened</Table.Column>
          <Table.Column>Severity</Table.Column>
        </Table.Header>
        <Table.Body>
          {results.map((row) => (
            <Table.Row
              key={row.id}
              id={row.id}
            >
              <Table.Cell>
                <div style={{ display: 'grid', gap: 'var(--rdk-space-50)' }}>
                  <span
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'baseline',
                      gap: 'var(--rdk-space-100)',
                    }}
                  >
                    <Text
                      as='span'
                      size='label-sm'
                      tone='muted'
                    >
                      {row.id}
                    </Text>
                    <Text
                      as='span'
                      size='body-md'
                      style={{ fontWeight: 500 }}
                    >
                      <Highlight
                        text={row.title}
                        query={/checkout|timeout/gi}
                      />
                    </Text>
                  </span>
                  <Text
                    as='span'
                    size='body-sm'
                    tone='muted'
                  >
                    <Highlight
                      text={row.snippet}
                      query={/checkout|timeout/gi}
                    />
                  </Text>
                </div>
              </Table.Cell>
              <Table.Cell>
                <Status
                  size='sm'
                  tone={statusTone(row.status)}
                >
                  {row.status}
                </Status>
              </Table.Cell>
              <Table.Cell>
                <Text
                  as='span'
                  size='code'
                >
                  {row.service}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text
                  as='span'
                  size='body-sm'
                >
                  {row.owner}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <span style={mutedText}>{row.opened}</span>
              </Table.Cell>
              <Table.Cell>
                <Badge
                  size='sm'
                  tone={row.severityTone}
                  emphasis='outline'
                >
                  {row.severity}
                </Badge>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div
      aria-busy='true'
      style={{ ...resultsPanel, display: 'grid', gap: 'var(--rdk-space-300)', padding: 'var(--rdk-space-400)' }}
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          style={{ display: 'grid', gap: 'var(--rdk-space-100)' }}
        >
          <Skeleton
            width={`calc(${index % 2 === 0 ? 260 : 210}px * var(--rdk-scale-space))`}
            height='calc(16px * var(--rdk-scale-space))'
          />
          <Skeleton
            width={`calc(${index % 3 === 0 ? 420 : 340}px * var(--rdk-scale-space))`}
            height='calc(12px * var(--rdk-scale-space))'
          />
        </div>
      ))}
    </div>
  );
}

function SearchComposition({
  state = 'ready',
  query = 'checkout timeout',
}: {
  state?: 'ready' | 'empty' | 'loading' | 'error';
  query?: string;
}) {
  const [filterValue, setFilterValue] = useState<FilterValue>(initialFilter);
  const [page, setPage] = useState(1);

  let body: ReactNode;
  if (state === 'loading') {
    body = <ResultsSkeleton />;
  } else if (state === 'empty') {
    body = (
      <div style={resultsPanel}>
        <InfoState
          icon={<IconSearch />}
          title={`No results for “${query}”`}
          description='Check the spelling, try a broader term such as “timeout”, or remove the Status filter to include mitigated incidents.'
          actions={
            <>
              <Button
                emphasis='solid'
                size='sm'
              >
                Clear filters
              </Button>
              <Button
                emphasis='ghost'
                size='sm'
              >
                Browse all incidents
              </Button>
            </>
          }
        />
      </div>
    );
  } else if (state === 'error') {
    body = (
      <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
        <Banner
          tone='danger'
          title='Search index is unavailable'
          action={
            <Button
              emphasis='outline'
              size='sm'
            >
              Retry
            </Button>
          }
        >
          The incident index stopped responding at 14:06 UTC. Filters are still editable while results are
          unavailable.
        </Banner>
        <div style={resultsPanel}>
          <InfoState
            icon={<IconAlert />}
            tone='danger'
            title='Results could not be loaded'
            description='The query reached the search gateway, but the index did not answer within 5 seconds.'
            actions={
              <Button
                emphasis='solid'
                size='sm'
              >
                Retry search
              </Button>
            }
          />
        </div>
      </div>
    );
  } else {
    body = (
      <>
        <ResultsTable />
        <Pagination.Root
          page={page}
          pageCount={16}
          pageSize={8}
          total={128}
          onPageChange={setPage}
          onPageSizeChange={() => setPage(1)}
        />
      </>
    );
  }

  return (
    <div
      style={{
        blockSize: '100dvh',
        overflow: 'auto',
        background: 'var(--rdk-color-bg-canvas)',
      }}
    >
      <div style={floatingHeader}>
        <div
          style={{
            inlineSize: 'min(100%, calc(720px * var(--rdk-scale-space)))',
          }}
        >
          <SearchField
            label='Search incidents'
            placeholder='Search incidents, services or runbooks'
            defaultValue={query}
            shape='pill'
            surface='glass'
          />
        </div>
      </div>
      <Page.Root width='wide'>
        <Page.Header
          eyebrow='Operations'
          title='Search'
          description='Find incidents, deployments and runbooks across Relay.'
          metadata={
            <>
              <Status
                size='sm'
                tone='warning'
              >
                3 open incidents
              </Status>
              <Status
                size='sm'
                tone='neutral'
              >
                Index updated 2 minutes ago
              </Status>
            </>
          }
        />
        <Page.Content layout='stack'>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: 'var(--rdk-space-200)',
            }}
          >
            <div style={{ flex: '1 1 calc(320px * var(--rdk-scale-space))', minInlineSize: 0 }}>
              <Filter.Root
                fields={incidentFields}
                value={filterValue}
                onChange={setFilterValue}
                labels={{ add: 'Filter', builder: 'Add filter', active: 'Active filters' }}
              >
                <Filter.Bar />
              </Filter.Root>
            </div>
            <SelectPanel.Root
              items={labelItems}
              selectionMode='multiple'
              showSelected
              defaultSelectedKeys={['checkout', 'customer-impact']}
              labels={{ selected: 'Selected', empty: 'No labels match' }}
              placeholder='Labels'
            >
              <SelectPanel.Label>Labels</SelectPanel.Label>
              <SelectPanel.Trigger />
              <SelectPanel.Popover>
                <SelectPanel.Search />
                <SelectPanel.List />
                <SelectPanel.Footer>
                  <Text
                    as='span'
                    size='body-sm'
                    tone='muted'
                  >
                    Labels narrow the list without changing the query.
                  </Text>
                </SelectPanel.Footer>
              </SelectPanel.Popover>
            </SelectPanel.Root>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              gap: 'var(--rdk-space-200)',
            }}
          >
            <Text
              as='p'
              size='body-md'
              style={{ margin: 0 }}
            >
              <strong>
                {state === 'empty'
                  ? '0 results'
                  : state === 'loading'
                    ? 'Searching'
                    : state === 'error'
                      ? 'Results unavailable'
                      : '128 results'}
              </strong>{' '}
              for “{query}”
            </Text>
            <Text
              as='p'
              size='label-sm'
              tone='muted'
              numeric
              style={{ margin: 0, marginInlineStart: 'auto' }}
            >
              {state === 'empty'
                ? 'No rows to show'
                : state === 'loading'
                  ? 'Loading results'
                  : state === 'error'
                    ? 'Index unavailable'
                    : 'Showing 1–8 of 128 · 2 active filters'}
            </Text>
          </div>

          {body}
        </Page.Content>
      </Page.Root>
    </div>
  );
}

const searchSource = `<div style={{ blockSize: '100dvh', overflow: 'auto' }}>
  <header style={{ position: 'sticky', insetBlockStart: 0, zIndex: 'var(--rdk-z-index-sticky)' }}>
    <SearchField
      label='Search incidents'
      placeholder='Search incidents, services or runbooks'
      defaultValue='checkout timeout'
      shape='pill'
      surface='glass'
    />
  </header>
  <Page.Root width='wide'>
    <Page.Header title='Search' description='Find incidents, deployments and runbooks across Relay.' />
    <Page.Content>
      <Filter.Root fields={incidentFields} value={value} onChange={setValue}>
        <Filter.Bar />
      </Filter.Root>
      <SelectPanel.Root items={labelItems} selectionMode='multiple' showSelected>
        <SelectPanel.Label>Labels</SelectPanel.Label>
        <SelectPanel.Trigger>Labels</SelectPanel.Trigger>
        <SelectPanel.Popover>
          <SelectPanel.Search />
          <SelectPanel.List />
        </SelectPanel.Popover>
      </SelectPanel.Root>
      <Table.Root aria-label='Incident search results'>
        <Table.Header>
          <Table.Column isRowHeader>Incident</Table.Column>
          <Table.Column>Status</Table.Column>
        </Table.Header>
        <Table.Body>…rows with <Highlight text={title} query={query} /></Table.Body>
      </Table.Root>
      <Pagination.Root page={1} pageCount={16} pageSize={8} total={128} />
    </Page.Content>
  </Page.Root>
</div>`;

export const SearchResults: Story = {
  render: () => <SearchComposition />,
  parameters: { docs: { source: { code: searchSource } } },
};

export const Empty: Story = {
  render: () => (
    <SearchComposition
      state='empty'
      query='settlement timeout'
    />
  ),
};

export const Loading: Story = {
  render: () => <SearchComposition state='loading' />,
};

export const Error: Story = {
  render: () => <SearchComposition state='error' />,
};

/** The collection at 560px: the filter bar wraps, the table scrolls sideways, the query stays on top. */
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
          inlineSize: 'calc(560px * var(--rdk-scale-space))',
          blockSize: 'calc(720px * var(--rdk-scale-space))',
          overflow: 'hidden',
          border: '1px solid var(--rdk-color-border-default)',
          borderRadius: 'var(--rdk-radius-surface)',
        }}
      >
        <SearchComposition />
      </div>
    </div>
  ),
};
