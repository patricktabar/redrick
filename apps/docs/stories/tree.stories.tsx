import { Tree } from '@patricktabar/redrick-react/tree';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Tree', component: Tree.Root } satisfies Meta<typeof Tree.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Tree.Root aria-label='Files'>
        <Tree.Item
          id='src'
          textValue='src'
        >
          <Tree.ItemContent>
            <Tree.ExpandButton />
            src
          </Tree.ItemContent>
          <Tree.Item
            id='index'
            textValue='index.ts'
          >
            <Tree.ItemContent>index.ts</Tree.ItemContent>
          </Tree.Item>
          <Tree.Item
            id='app'
            textValue='app.tsx'
          >
            <Tree.ItemContent>app.tsx</Tree.ItemContent>
          </Tree.Item>
        </Tree.Item>
        <Tree.Item
          id='readme'
          textValue='README.md'
        >
          <Tree.ItemContent>README.md</Tree.ItemContent>
        </Tree.Item>
      </Tree.Root>
    </div>
  ),
};

/** Checkbox rows: a folder selects its subtree, a parent shows mixed when only part of it is selected. */
export const Checkboxes: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Tree.Root
        aria-label='Files'
        showCheckboxes
        cascade
        defaultExpandedKeys={['src']}
      >
        <Tree.Item
          id='src'
          textValue='src'
        >
          <Tree.ItemContent>
            <Tree.ExpandButton />
            src
          </Tree.ItemContent>
          <Tree.Item
            id='index'
            textValue='index.ts'
          >
            <Tree.ItemContent>index.ts</Tree.ItemContent>
          </Tree.Item>
          <Tree.Item
            id='app'
            textValue='app.tsx'
          >
            <Tree.ItemContent>app.tsx</Tree.ItemContent>
          </Tree.Item>
        </Tree.Item>
        <Tree.Item
          id='readme'
          textValue='README.md'
        >
          <Tree.ItemContent>README.md</Tree.ItemContent>
        </Tree.Item>
      </Tree.Root>
    </div>
  ),
};
