import { Tree, useTreeDragAndDrop } from '@patricktabar/redrick-react/tree';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Collections/Tree', component: Tree.Root } satisfies Meta<typeof Tree.Root>;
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

/** Reordering: drag a row and the data follows the drop, inside the same folder. */
const DragAndDropDemo = () => {
    const [files, setFiles] = useState([
      { id: 'readme', label: 'README.md' },
      { id: 'license', label: 'LICENSE' },
      { id: 'changelog', label: 'CHANGELOG.md' },
      { id: 'tsconfig', label: 'tsconfig.json' },
    ]);

    const { dragAndDropHooks } = useTreeDragAndDrop({
      getItems: (keys) =>
        [...keys].map((key) => ({ 'text/plain': files.find((file) => file.id === key)?.label ?? '' })),
      onReorder: (event) => {
        const moved = new Set(event.keys);
        const block = files.filter((file) => moved.has(file.id));
        const rest = files.filter((file) => !moved.has(file.id));
        const targetIndex = rest.findIndex((file) => file.id === event.target.key);
        const at = event.target.dropPosition === 'after' ? targetIndex + 1 : targetIndex;
        setFiles([...rest.slice(0, at), ...block, ...rest.slice(at)]);
      },
    });

    return (
      <div style={{ maxWidth: 320 }}>
        <Tree.Root
          aria-label='Files'
          dragAndDropHooks={dragAndDropHooks}
        >
          {files.map((file) => (
            <Tree.Item
              key={file.id}
              id={file.id}
              textValue={file.label}
            >
              <Tree.ItemContent>{file.label}</Tree.ItemContent>
            </Tree.Item>
          ))}
        </Tree.Root>
      </div>
    );
};

export const DragAndDrop: Story = {
  render: () => <DragAndDropDemo />,
};
