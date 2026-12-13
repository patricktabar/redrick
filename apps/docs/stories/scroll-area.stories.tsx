import { ScrollArea, SCROLL_AREA_ORIENTATIONS } from '@patricktabar/redrick-react/scroll-area';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
  args: { maxHeight: '160px', orientation: 'vertical' },
  argTypes: controls({
    orientation: SCROLL_AREA_ORIENTATIONS,
    maxHeight: { type: 'string', description: 'Any CSS length; the height at which the viewport starts to scroll.' },
  }),
} satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <ScrollArea {...args}>
        {Array.from({ length: 24 }, (_, i) => (
          <p
            key={i}
            style={{ margin: '8px 0' }}
          >
            Row {i + 1}
          </p>
        ))}
      </ScrollArea>
    </div>
  ),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal', maxHeight: 'auto' },
  render: (args) => (
    <ScrollArea {...args}>
      <div style={{ display: 'flex', gap: 12, width: 'max-content' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            style={{ width: 120, height: 80, background: 'var(--rdk-color-bg-sunken)' }}
          />
        ))}
      </div>
    </ScrollArea>
  ),
};

/** Twelve quotes in a fixed-height area: the list a screen keeps short so the page stays scannable. */
function ScrollAreaRealContent() {
  const copy = useRealCopy();
  const rows = Array.from({ length: 12 }, (_, index) => ({
    client: copy.table.rows[index % copy.table.rows.length]?.client ?? '',
    amount: copy.table.rows[index % copy.table.rows.length]?.amount ?? '',
    due: copy.table.rows[index % copy.table.rows.length]?.due ?? '',
  }));
  return (
    <div style={{ maxWidth: 360 }}>
      <ScrollArea maxHeight='200px'>
        {rows.map((row, index) => (
          <p
            key={`${row.client}-${index}`}
            style={{ display: 'flex', justifyContent: 'space-between', gap: 12, margin: '8px 0' }}
          >
            <span>{row.client}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{row.amount}</span>
          </p>
        ))}
      </ScrollArea>
    </div>
  );
}

export const RealContent: Story = { render: () => <ScrollAreaRealContent /> };
