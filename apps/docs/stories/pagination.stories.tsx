import { Pagination } from '@patricktabar/redrick-react/pagination';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Collections/Pagination',
  component: Pagination.Root,
  args: { pageCount: 20 },
} satisfies Meta<typeof Pagination.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function Full({ start = 9, count = 20 }: { start?: number; count?: number }) {
  const [page, setPage] = useState(start);
  const [pageSize, setPageSize] = useState(20);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <Pagination.Root
        page={page}
        pageCount={count}
        pageSize={pageSize}
        total={count * pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
        Page {page} is the one in the URL of a real product; this is the state the control reports.
      </p>
    </div>
  );
}

export const Playground: Story = {
  render: () => <Full />,
};

/** The current page is ink with an underline, not a filled square — it is a location, not an action. */
export const Edges: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      <Pagination.Root
        page={1}
        pageCount={20}
      />
      <Pagination.Root
        page={20}
        pageCount={20}
      />
      <Pagination.Root
        page={1}
        pageCount={1}
      />
    </div>
  ),
};

/** When the page lives in the URL, every number is an anchor the browser can open in a new tab. */
export const Links: Story = {
  render: () => (
    <Pagination.Root
      page={9}
      pageCount={20}
      hrefForPage={(page) => `/invoices?page=${page}`}
    />
  ),
};

/** The range is stated once, beside the control, from `total` and `pageSize`. */
export const RangeAndSize: Story = {
  render: () => (
    <Pagination.Root
      page={2}
      pageCount={16}
      pageSize={20}
      total={312}
      onPageSizeChange={() => {}}
    />
  ),
};

/** Below a breakpoint a phone keeps two arrows and a sentence: seven targets do not fit. */
export const Compact: Story = {
  render: () => (
    <Pagination.Root
      page={4}
      pageCount={16}
      compact
    />
  ),
};

/**
 * A keyset list: the core sent a next cursor and no total, so there is no page to number. Two steps and
 * the size selector stay; the numbers, the range line and the goto field are gone rather than faked.
 */
function KeysetExample() {
  const [pageSize, setPageSize] = useState(20);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <Pagination.Root
        mode='keyset'
        hasNext
        hasPrev
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onNext={() => {}}
        onPrev={() => {}}
      />
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
        No page count was invented: the cursor moves the list, and the size selector is the only tool.
      </p>
    </div>
  );
}

export const Keyset: Story = {
  // A story's `render` is not a component: a hook belongs in one, or eslint's rules-of-hooks rejects the file.
  render: () => <KeysetExample />,
};

/** The site's card: the component alone, sized for the card stage — no page, no notes, nothing to crop. */
export const Card: Story = {
  render: () => (
    <Pagination.Root
      page={3}
      pageCount={12}
    />
  ),
};
