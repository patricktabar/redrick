import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Navigation/Breadcrumbs', component: Breadcrumbs.Root } satisfies Meta<typeof Breadcrumbs.Root>;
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

/** A real trail: two levels of context and the quote number you are actually looking at. */
function BreadcrumbsRealContent() {
  const copy = useRealCopy();
  const trail = [...copy.page.crumbs, copy.practice.number];
  return (
    <Breadcrumbs.Root>
      {trail.map((crumb, index) => (
        <Breadcrumbs.Item key={crumb}>
          {index < trail.length - 1 ? <Breadcrumbs.Link href='#'>{crumb}</Breadcrumbs.Link> : <Breadcrumbs.Link>{crumb}</Breadcrumbs.Link>}
        </Breadcrumbs.Item>
      ))}
    </Breadcrumbs.Root>
  );
}

export const RealContent: Story = { render: () => <BreadcrumbsRealContent /> };
