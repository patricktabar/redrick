import { Button } from '@patricktabar/redrick-react/button';
import { SidePeek } from '@patricktabar/redrick-react/side-peek';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Overlays/SidePeek',
  component: SidePeek.Root,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SidePeek.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  { id: 'inv-1042', title: 'Invoice INV-1042', amount: '€ 4,280.00', status: 'Awaiting approval' },
  { id: 'inv-1043', title: 'Invoice INV-1043', amount: '€ 1,150.00', status: 'Paid' },
  { id: 'inv-1044', title: 'Invoice INV-1044', amount: '€ 760.00', status: 'Draft' },
];

function PeekDemo({ mode = 'side' }: { mode?: 'side' | 'center' | 'full' }) {
  return (
    <SidePeek.Root
      defaultOpen
      defaultMode={mode}
      defaultActiveItem='inv-1042'
    >
      <div
        style={{
          display: 'grid',
          gap: 'var(--rdk-space-150)',
          padding: 'var(--rdk-space-400)',
          maxInlineSize: 720,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-headline-md)',
            fontSize: 'var(--rdk-font-size-headline-md)',
            fontWeight: 400,
          }}
        >
          Invoices
        </h1>
        {rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--rdk-space-200)',
              padding: 'var(--rdk-space-200)',
              border: '1px solid var(--rdk-color-border-subtle)',
              borderRadius: 'var(--rdk-radius-sm)',
              background: 'var(--rdk-color-bg-surface)',
            }}
          >
            <SidePeek.Trigger
              itemKey={row.id}
              emphasis='ghost'
              align='start'
            >
              {row.title}
            </SidePeek.Trigger>
            <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
              {row.amount} · {row.status}
            </span>
          </div>
        ))}
      </div>
      <SidePeek.Panel
        title={({ activeItem }) => rows.find((row) => row.id === activeItem)?.title ?? 'Invoice'}
        description={({ activeItem }) => {
          const row = rows.find((entry) => entry.id === activeItem);
          return row ? `${row.amount} · ${row.status}` : undefined;
        }}
        actions={() => (
          <>
            <Button
              size='sm'
              emphasis='outline'
            >
              Flag
            </Button>
            <Button
              size='sm'
              onPress={() => undefined}
            >
              Approve
            </Button>
          </>
        )}
      >
        {({ activeItem }) => {
          const row = rows.find((entry) => entry.id === activeItem);
          return (
            <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
              <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
                The list stays interactive while the side peek is open. Resize the panel with the separator or
                its arrow keys; switch between side, center and full from the header without losing this item.
              </p>
              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr',
                  gap: 'var(--rdk-space-100) var(--rdk-space-300)',
                  margin: 0,
                }}
              >
                <dt style={{ color: 'var(--rdk-color-fg-muted)' }}>Invoice</dt>
                <dd style={{ margin: 0 }}>{row?.title}</dd>
                <dt style={{ color: 'var(--rdk-color-fg-muted)' }}>Amount</dt>
                <dd style={{ margin: 0 }}>{row?.amount}</dd>
                <dt style={{ color: 'var(--rdk-color-fg-muted)' }}>Status</dt>
                <dd style={{ margin: 0 }}>{row?.status}</dd>
              </dl>
              <div style={{ display: 'grid', gap: 'var(--rdk-space-150)' }}>
                {Array.from({ length: 18 }, (_, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 'var(--rdk-space-200)',
                      paddingBlockEnd: 'var(--rdk-space-100)',
                      borderBlockEnd: '1px solid var(--rdk-color-border-subtle)',
                      color: 'var(--rdk-color-fg-muted)',
                      fontSize: 'var(--rdk-font-size-body-sm)',
                    }}
                  >
                    <span>Line item {index + 1}</span>
                    <span>€ {(120 + index * 17).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        }}
      </SidePeek.Panel>
    </SidePeek.Root>
  );
}

export const Playground: Story = {
  render: () => <PeekDemo />,
};

export const Center: Story = {
  render: () => <PeekDemo mode='center' />,
};

export const Full: Story = {
  render: () => <PeekDemo mode='full' />,
};
