import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TransferList, type TransferItem } from '@patricktabar/redrick-react/transfer-list';

const people: TransferItem[] = [
  { id: 'ana', label: 'Ana Duarte', description: 'Product' },
  { id: 'cai', label: 'Cai Nakamura', description: 'Platform' },
  { id: 'eli', label: 'Eli Rossi', description: 'Design' },
  { id: 'fay', label: 'Fay Mensah', description: 'Support' },
  { id: 'gus', label: 'Gus Petrov', description: 'Platform' },
  { id: 'hana', label: 'Hana Sato', description: 'Data' },
  { id: 'ivo', label: 'Ivo Marchetti', description: 'Finance' },
  { id: 'bo', label: 'Bo Lindqvist', description: 'Security' },
  { id: 'dee', label: 'Dee Okafor', description: 'Design' },
];

const meta = {
  title: 'Collections/TransferList',
  component: TransferList,
  parameters: { layout: 'centered' },
  args: { items: people },
} satisfies Meta<typeof TransferList>;

export default meta;
type Story = StoryObj<typeof meta>;



/** Two cards and a rail. Selection is a state of the row, not a column of checkboxes. */
export const Playground: Story = {
  render: () => (
    <TransferList
      items={people}
      defaultTargetKeys={['bo', 'dee']}
    >
      <TransferList.Panel
        side='source'
        title='Available'
      />
      <TransferList.Rail />
      <TransferList.Panel
        side='target'
        title='Assigned'
      />
    </TransferList>
  ),
};

/** The value is the keys that have been moved, so the caller never parses two lists back into one. */
function ControlledDemo() {
  const [targetKeys, setTargetKeys] = useState<string[]>(['bo']);
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <TransferList
        items={people}
        targetKeys={targetKeys}
        onChange={(value) => setTargetKeys(value.targetKeys)}
      >
        <TransferList.Panel
          side='source'
          title='Available'
        />
        <TransferList.Rail />
        <TransferList.Panel
          side='target'
          title='Assigned'
        />
      </TransferList>
      <code style={{ fontSize: 12, color: 'var(--rdk-color-fg-muted)' }}>targetKeys: [{targetKeys.join(', ')}]</code>
    </div>
  );
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
};

/** Empty states name the action, because an empty box has never told anyone what to do next. */
export const EmptyTarget: Story = {
  render: () => (
    <TransferList items={people}>
      <TransferList.Panel
        side='source'
        title='Available'
      />
      <TransferList.Rail />
      <TransferList.Panel
        side='target'
        title='Assigned'
      />
    </TransferList>
  ),
};
