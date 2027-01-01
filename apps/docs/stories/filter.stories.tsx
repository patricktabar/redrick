import { Filter, type FilterField, type FilterValue } from '@patricktabar/redrick-react/filter';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const fields: FilterField[] = [
  { id: 'title', label: 'Title', type: 'string' },
  {
    id: 'status',
    label: 'Status',
    type: 'status',
    options: [
      { id: 'open', label: 'Open', tone: 'info' },
      { id: 'in-progress', label: 'In progress', tone: 'accent' },
      { id: 'blocked', label: 'Blocked', tone: 'danger' },
      { id: 'done', label: 'Done', tone: 'success' },
    ],
  },
  {
    id: 'priority',
    label: 'Priority',
    type: 'select',
    options: [
      { id: 'low', label: 'Low' },
      { id: 'medium', label: 'Medium' },
      { id: 'high', label: 'High' },
    ],
  },
  {
    id: 'owner',
    label: 'Owner',
    type: 'person',
    options: [
      { id: 'ada', label: 'Ada Lovelace', group: 'People', description: 'Platform' },
      { id: 'grace', label: 'Grace Hopper', group: 'People', description: 'Compiler' },
      { id: 'alan', label: 'Alan Turing', group: 'People', description: 'Research' },
    ],
  },
  {
    id: 'labels',
    label: 'Labels',
    type: 'multiselect',
    options: [
      { id: 'design', label: 'design', group: 'Labels' },
      { id: 'bug', label: 'bug', group: 'Labels' },
      { id: 'docs', label: 'docs', group: 'Labels' },
    ],
  },
  { id: 'points', label: 'Points', type: 'number' },
  { id: 'due', label: 'Due', type: 'date' },
  { id: 'archived', label: 'Archived', type: 'checkbox' },
];

const meta = {
  title: 'Forms/Filter',
  component: Filter.Root,
  args: { fields },
} satisfies Meta<typeof Filter.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function BarDemo({ initial }: { initial: FilterValue }) {
  const [value, setValue] = useState<FilterValue>(initial);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 760 }}>
      <Filter.Root
        fields={fields}
        value={value}
        onChange={setValue}
        labels={{ add: 'Filter', builder: 'Add filter', active: 'Active filters' }}
      >
        <Filter.Bar />
      </Filter.Root>
      <pre
        style={{
          margin: 0,
          padding: 'var(--rdk-space-200)',
          borderRadius: 'var(--rdk-radius-control)',
          background: 'var(--rdk-color-bg-sunken)',
          color: 'var(--rdk-color-fg-muted)',
          fontSize: 'var(--rdk-font-size-body-sm)',
          overflow: 'auto',
        }}
      >
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function InlineBuilder() {
  const [value, setValue] = useState<FilterValue>({
    combinator: 'and',
    rules: [{ field: 'title', operator: 'is', value: '' }],
  });
  return (
    <div style={{ maxWidth: 760 }}>
      <Filter.Root
        fields={fields}
        value={value}
        onChange={setValue}
      >
        <Filter.Group>
          <Filter.Rule>
            <Filter.Field />
            <Filter.Operator />
            <Filter.Value />
            <Filter.RemoveRule />
          </Filter.Rule>
          <Filter.AddRule />
        </Filter.Group>
      </Filter.Root>
    </div>
  );
}

export const Playground: Story = {
  render: () => (
    <BarDemo
      initial={{
        combinator: 'and',
        rules: [{ field: 'status', operator: 'is', value: 'open' }],
      }}
    />
  ),
};

export const Compound: Story = {
  render: () => (
    <BarDemo
      initial={{
        combinator: 'or',
        rules: [
          { field: 'priority', operator: 'is', value: 'high' },
          { field: 'due', operator: 'is_before', value: '2026-12-31' },
        ],
      }}
    />
  ),
};

export const Builder: Story = {
  render: () => <InlineBuilder />,
};
