import { parseDate, type DateValue } from '@internationalized/date';
import { PropertyGrid, type PropertyGridOption } from '@patricktabar/redrick-react/property-grid';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const statuses: PropertyGridOption[] = [
  { id: 'open', label: 'Open', tone: 'info', group: 'Status' },
  { id: 'in-progress', label: 'In progress', tone: 'accent', group: 'Status' },
  { id: 'blocked', label: 'Blocked', tone: 'danger', group: 'Status' },
  { id: 'done', label: 'Done', tone: 'success', group: 'Status' },
];

const labels: PropertyGridOption[] = [
  { id: 'design', label: 'design', tone: 'accent', group: 'Labels' },
  { id: 'a11y', label: 'a11y', tone: 'warning', group: 'Labels' },
  { id: 'bug', label: 'bug', tone: 'danger', group: 'Labels' },
  { id: 'docs', label: 'docs', tone: 'info', group: 'Labels' },
  { id: 'infra', label: 'infra', tone: 'neutral', group: 'Labels' },
];

const people: PropertyGridOption[] = [
  { id: 'ada', label: 'Ada Lovelace', description: 'Platform', group: 'People' },
  { id: 'grace', label: 'Grace Hopper', description: 'Compiler', group: 'People' },
  { id: 'alan', label: 'Alan Turing', description: 'Research', group: 'People' },
];

const meta = {
  title: 'Content/PropertyGrid',
  component: PropertyGrid.Root,
  args: { children: null },
} satisfies Meta<typeof PropertyGrid.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function PropertyGridDemo() {
  const [name, setName] = useState('Quarterly review');
  const [status, setStatus] = useState<string | null>('open');
  const [tags, setTags] = useState<string[]>(['design', 'docs']);
  const [due, setDue] = useState<DateValue | null>(parseDate('2026-05-12'));
  const [owner, setOwner] = useState<string | null>('ada');

  return (
    <div style={{ maxWidth: 560 }}>
      <PropertyGrid label='Project properties'>
        <PropertyGrid.Row
          label='Name'
          value={name}
          onCommit={setName}
        />
        <PropertyGrid.Row
          label='Status'
          editor='select'
          value={status}
          options={statuses}
          onCommit={setStatus}
        />
        <PropertyGrid.Row
          label='Labels'
          editor='multi-select'
          value={tags}
          options={labels}
          onCommit={setTags}
        />
        <PropertyGrid.Row
          label='Due'
          editor='date'
          value={due}
          onCommit={setDue}
        />
        <PropertyGrid.Row
          label='Owner'
          editor='relation'
          value={owner}
          options={people}
          onCommit={setOwner}
        />
        <PropertyGrid.Row
          label='Approver'
          value={null}
          hint='Not assigned yet'
        />
        <PropertyGrid.Row
          label='Environment'
          value='production'
          readOnly
        />
      </PropertyGrid>
    </div>
  );
}

export const Playground: Story = { render: () => <PropertyGridDemo /> };

export const ReadOnly: Story = {
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <PropertyGrid
        label='Project properties'
        readOnly
      >
        <PropertyGrid.Row
          label='Name'
          value='Quarterly review'
        />
        <PropertyGrid.Row
          label='Status'
          editor='select'
          value='open'
          options={statuses}
        />
        <PropertyGrid.Row
          label='Labels'
          editor='multi-select'
          value={['design', 'docs']}
          options={labels}
        />
        <PropertyGrid.Row
          label='Due'
          editor='date'
          value={parseDate('2026-05-12')}
        />
        <PropertyGrid.Row
          label='Approver'
          value={null}
        />
      </PropertyGrid>
    </div>
  ),
};
