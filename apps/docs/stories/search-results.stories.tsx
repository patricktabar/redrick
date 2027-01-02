import { SearchComposition } from '@patricktabar/redrick-compositions';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Patterns/Search and results',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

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
        <SearchComposition height='100%' />
      </div>
    </div>
  ),
};
