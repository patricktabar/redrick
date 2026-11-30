import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Table } from '@patricktabar/redrick-react/table';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Table', component: Table.Root } satisfies Meta<typeof Table.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const projects = [
  { id: '1', name: 'Apollo', owner: 'Ada', status: 'Active' },
  { id: '2', name: 'Borealis', owner: 'Grace', status: 'Paused' },
  { id: '3', name: 'Cassiopeia', owner: 'Linus', status: 'Active' },
];

export const Playground: Story = {
  render: () => (
    <Table.Root aria-label='Projects'>
      <Table.Header>
        <Table.Column>
          <Checkbox slot='selection' />
        </Table.Column>
        <Table.Column isRowHeader>Name</Table.Column>
        <Table.Column>Owner</Table.Column>
        <Table.Column>Status</Table.Column>
      </Table.Header>
      <Table.Body>
        {projects.map((p) => (
          <Table.Row
            key={p.id}
            id={p.id}
          >
            <Table.Cell>
              <Checkbox slot='selection' />
            </Table.Cell>
            <Table.Cell>{p.name}</Table.Cell>
            <Table.Cell>{p.owner}</Table.Cell>
            <Table.Cell>{p.status}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  ),
};

export const Selectable: Story = {
  render: () => (
    <Table.Root
      aria-label='Projects'
      selectionMode='multiple'
    >
      <Table.Header>
        <Table.Column>
          <Checkbox slot='selection' />
        </Table.Column>
        <Table.Column isRowHeader>Name</Table.Column>
        <Table.Column>Status</Table.Column>
      </Table.Header>
      <Table.Body>
        {projects.map((p) => (
          <Table.Row
            key={p.id}
            id={p.id}
          >
            <Table.Cell>
              <Checkbox slot='selection' />
            </Table.Cell>
            <Table.Cell>{p.name}</Table.Cell>
            <Table.Cell>{p.status}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  ),
};

export const Empty: Story = {
  render: () => (
    <Table.Root aria-label='Projects'>
      <Table.Header>
        <Table.Column>
          <Checkbox slot='selection' />
        </Table.Column>
        <Table.Column isRowHeader>Name</Table.Column>
      </Table.Header>
      <Table.Body renderEmptyState={() => <p style={{ padding: 16 }}>No projects yet.</p>}>{[]}</Table.Body>
    </Table.Root>
  ),
};
