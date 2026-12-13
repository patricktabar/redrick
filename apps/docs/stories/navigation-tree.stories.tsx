import { NavigationTree } from '@patricktabar/redrick-react/navigation-tree';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Collections/NavigationTree', component: NavigationTree.Root } satisfies Meta<
  typeof NavigationTree.Root
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <NavigationTree.Root aria-label='Docs'>
        <NavigationTree.Item
          id='guides'
          textValue='Guides'
          href='/guides'
        >
          <NavigationTree.ItemContent>
            <NavigationTree.ExpandButton />
            Guides
          </NavigationTree.ItemContent>
          <NavigationTree.Item
            id='layout'
            textValue='Layout'
            href='/guides/layout'
          >
            <NavigationTree.ItemContent>Layout</NavigationTree.ItemContent>
          </NavigationTree.Item>
          <NavigationTree.Item
            id='color'
            textValue='Color'
            href='/guides/color'
          >
            <NavigationTree.ItemContent>Color</NavigationTree.ItemContent>
          </NavigationTree.Item>
        </NavigationTree.Item>
        <NavigationTree.Item
          id='components'
          textValue='Components'
          href='/components'
        >
          <NavigationTree.ItemContent>
            <NavigationTree.ExpandButton />
            Components
          </NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Root>
    </div>
  ),
};
