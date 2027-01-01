import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Block, Sortable, type BlockTypeOption } from '@patricktabar/redrick-react/block';
import { Editable } from '@patricktabar/redrick-react/editable';

const meta = {
  title: 'Content/Block',
  component: Block.Root,
  args: {
    id: 'block',
    labels: {
      list: 'Document blocks',
      add: 'Add block below',
      handle: 'Block actions',
      moveUp: 'Move up',
      moveDown: 'Move down',
      turnInto: 'Turn into',
    },
  },
} satisfies Meta<typeof Block.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

interface DocumentBlock {
  id: string;
  type: string;
  text: string;
}

const startingBlocks: DocumentBlock[] = [
  {
    id: 'intro',
    type: 'paragraph',
    text: 'Redrick blocks compose any content and reorder without a rich-text framework.',
  },
  { id: 'why', type: 'heading', text: 'Why a block wrapper' },
  { id: 'quote', type: 'quote', text: 'Drag the grip to move a block, or use the grip menu and Ctrl/Cmd + Arrow.' },
  { id: 'next', type: 'list', text: 'Editable supplies the text; Menu.Submenu supplies Turn into.' },
];

const types: BlockTypeOption[] = [
  { id: 'paragraph', label: 'Paragraph' },
  { id: 'heading', label: 'Heading' },
  { id: 'quote', label: 'Quote' },
  { id: 'list', label: 'Bulleted list' },
];

function BlockDocument({ blocks: initial = startingBlocks }: { blocks?: DocumentBlock[] }) {
  const [blocks, setBlocks] = useState(initial);

  const reorder = (ids: string[]) => {
    setBlocks((current) => ids.map((id) => current.find((block) => block.id === id)!));
  };

  const addBelow = (afterId: string) => {
    setBlocks((current) => {
      const index = current.findIndex((block) => block.id === afterId);
      if (index === -1) return current;
      const nextId = `block-${current.length + 1}-${Date.now().toString(36)}`;
      const next = [...current];
      next.splice(index + 1, 0, { id: nextId, type: 'paragraph', text: '' });
      return next;
    });
  };

  const turnInto = (id: string, type: string) => {
    setBlocks((current) => current.map((block) => (block.id === id ? { ...block, type } : block)));
  };

  const commitText = (id: string, text: string) => {
    setBlocks((current) => current.map((block) => (block.id === id ? { ...block, text } : block)));
  };

  return (
    <div style={{ maxInlineSize: 640 }}>
      <Sortable
        ids={blocks.map((block) => block.id)}
        onReorder={reorder}
        onAddBelow={addBelow}
        onTurnInto={turnInto}
        types={types}
      >
        {blocks.map((block) => (
          <Block.Root
            key={block.id}
            id={block.id}
            type={block.type}
          >
            <Editable
              value={block.text}
              onCommit={(text) => commitText(block.id, text)}
              placeholder='Write a block…'
              aria-label={`Edit ${block.type} block`}
            >
              <Editable.Preview />
              <Editable.Input />
            </Editable>
          </Block.Root>
        ))}
      </Sortable>
    </div>
  );
}

/** Editable text blocks in a sortable document: drag the grip, use the menu, or Ctrl/Cmd + Arrow. */
export const Playground: Story = {
  render: () => <BlockDocument />,
};

/** Turn into uses Menu.Submenu and keeps the block's id and text while its type changes. */
export const TurnInto: Story = {
  render: () => (
    <BlockDocument
      blocks={[
        { id: 'title', type: 'heading', text: 'Quarterly review' },
        {
          id: 'summary',
          type: 'paragraph',
          text: 'Open the grip menu and turn this paragraph into a quote or a heading.',
        },
        { id: 'aside', type: 'quote', text: 'The id and content survive every turn.' },
      ]}
    />
  ),
};

/** Any content works: a block is a wrapper, not a text editor. */
export const AnyContent: Story = {
  render: () => (
    <div style={{ maxInlineSize: 640 }}>
      <Sortable ids={['stats', 'note']}>
        <Block.Root
          id='stats'
          defaultType='heading'
        >
          <h2 style={{ margin: 0, font: 'inherit' }}>Nine packages, one version</h2>
        </Block.Root>
        <Block.Root
          id='note'
          defaultType='paragraph'
        >
          <div style={{ display: 'grid', gap: 'var(--rdk-space-100)' }}>
            <span>Tokens, themes, React, charts and the MCP server ship together.</span>
            <a href='#docs'>Read the docs</a>
          </div>
        </Block.Root>
      </Sortable>
    </div>
  ),
};
