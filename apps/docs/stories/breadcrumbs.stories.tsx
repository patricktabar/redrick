import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Breadcrumbs', component: Breadcrumbs.Root } satisfies Meta<typeof Breadcrumbs.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <nav aria-label='Breadcrumb'>
      <Breadcrumbs.Root>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Home</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Projects</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
        </Breadcrumbs.Item>
      </Breadcrumbs.Root>
    </nav>
  ),
};

export const Long: Story = {
  render: () => (
    <nav aria-label='Breadcrumb'>
      <Breadcrumbs.Root>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Workspace</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Finance</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Invoices</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>2026</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link>INV-1042</Breadcrumbs.Link>
        </Breadcrumbs.Item>
      </Breadcrumbs.Root>
    </nav>
  ),
};

/** A deep path: first item, the middle behind an ellipsis, the last two always visible. */
export const Collapsed: Story = {
  render: () => (
    <Breadcrumbs.Root maxItems={4}>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Workspace</Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Projects</Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Apollo</Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Deployments</Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Production</Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>
        <Breadcrumbs.Link href='#'>Logs</Breadcrumbs.Link>
      </Breadcrumbs.Item>
    </Breadcrumbs.Root>
  ),
};
