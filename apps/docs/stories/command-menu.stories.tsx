import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CommandMenu, type CommandMenuItem } from '@patricktabar/redrick-react/command-menu';

const commands: CommandMenuItem[] = [
  { id: 'design', label: 'Design', description: 'Open the design review', keywords: 'ui layout figma', group: 'Actions', insert: 'design ' },
  { id: 'bug', label: 'Bug', description: 'File a defect', keywords: 'issue defect', group: 'Actions', insert: 'bug ' },
  { id: 'review', label: 'Review', description: 'Request a review', keywords: 'approve pr', group: 'Suggestions', insert: 'review ' },
  { id: 'summarise', label: 'Summarise', description: 'Summarise the thread', keywords: 'summary digest', group: 'Suggestions', insert: 'summarise ' },
  { id: 'assign', label: 'Assign', description: 'Assign to a teammate', keywords: 'owner teammate', group: 'People', insert: 'assign ' },
];

const meta = {
  title: 'Forms/CommandMenu',
  component: CommandMenu.Root,
  args: { items: commands },
} satisfies Meta<typeof CommandMenu.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ trigger = '/', initial = '/' }: { trigger?: string; initial?: string }) {
  const [value, setValue] = useState(initial);
  const [chosen, setChosen] = useState<string>('none');
  return (
    <div style={{ display: 'grid', maxInlineSize: 520, gap: 12 }}>
      <CommandMenu.Root
        items={commands}
        trigger={trigger}
        onSelect={(item) => setChosen(item.label)}
        labels={{ empty: 'No commands match', menu: 'Commands' }}
      >
        <CommandMenu.Editor
          aria-label='Message'
          placeholder={`Type ${trigger} for commands`}
          value={value}
          onValueChange={setValue}
          autoFocus
        />
        <CommandMenu.Popover>
          <CommandMenu.List />
        </CommandMenu.Popover>
      </CommandMenu.Root>
      <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        Chosen: {chosen}
      </span>
    </div>
  );
}

export const Playground: Story = { render: () => <Demo /> };
export const AtSign: Story = { render: () => <Demo trigger='@' initial='Ping @' /> };
