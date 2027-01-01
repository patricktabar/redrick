import { SelectPanel } from '@patricktabar/redrick-react/select-panel';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import type { Key } from 'react-aria-components';

const labels = [
  { id: 'agent:todo', label: 'agent:todo', group: 'Selected' },
  { id: 'design', label: 'design', description: 'Design work', group: 'Selected' },
  { id: 'from:founder', label: 'from:founder', description: 'Filed by the founder', group: 'Selected' },
  { id: 'agent:review', label: 'agent:review', description: 'PR open — waiting on Patrick', group: 'Suggestions', meta: 'Recent' },
  { id: 'agent:working', label: 'agent:working', description: 'Agent is implementing this', group: 'Suggestions', meta: 'Recent' },
  { id: 'from-franco-design', label: 'from-franco-design', description: 'Finding from the design/composition review agent', group: 'Suggestions', meta: 'Recent' },
  { id: 'accessibility', label: 'accessibility', description: 'Barrier affecting people with disabilities', group: 'Labels' },
  { id: 'bug', label: 'bug', description: 'Something is broken', group: 'Labels' },
  { id: 'enhancement', label: 'enhancement', description: 'New feature or request', group: 'Labels' },
];

const meta = {
  title: 'Forms/SelectPanel',
  component: SelectPanel.Root,
  args: { items: labels },
} satisfies Meta<typeof SelectPanel.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function PanelDemo({ multiple = false, showSelected = false }: { multiple?: boolean; showSelected?: boolean }) {
  const [keys, setKeys] = useState<Set<Key>>(new Set<Key>(['agent:todo', 'design', 'from:founder']));
  return (
    <div style={{ maxWidth: 360 }}>
      <SelectPanel.Root
        items={labels}
        selectionMode={multiple ? 'multiple' : 'single'}
        selectedKeys={keys}
        onSelectionChange={setKeys}
        showSelected={showSelected}
        labels={{ selected: 'Selected', empty: 'No labels match' }}
        placeholder='Labels'
      >
        <SelectPanel.Label>Labels</SelectPanel.Label>
        <SelectPanel.Trigger>Labels</SelectPanel.Trigger>
        <SelectPanel.Popover>
          <SelectPanel.Search />
          <SelectPanel.List />
          <SelectPanel.Footer>
            <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
              Edit labels
            </span>
          </SelectPanel.Footer>
        </SelectPanel.Popover>
      </SelectPanel.Root>
    </div>
  );
}

export const Playground: Story = { render: () => <PanelDemo /> };
export const Multiple: Story = { render: () => <PanelDemo multiple showSelected /> };
