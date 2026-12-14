import { ScrollArea, SCROLL_AREA_FADES, SCROLL_AREA_ORIENTATIONS, SCROLL_AREA_VARIANTS } from '@patricktabar/redrick-react/scroll-area';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Layout/ScrollArea',
  component: ScrollArea,
  args: { maxHeight: '160px', orientation: 'vertical', variant: 'default', fade: 'none' },
  argTypes: controls({
    orientation: SCROLL_AREA_ORIENTATIONS,
    variant: SCROLL_AREA_VARIANTS,
    fade: SCROLL_AREA_FADES,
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

/**
 * Two bars, one component. `default` thins and tints the native scrollbar — wheel, touch, keyboard and
 * find-in-page keep working and nothing is downloaded. `overlay` draws the bar above the content and lets it
 * leave: it is the one for a sidebar or a panel, where a bar that takes 8px of layout moves the text when it
 * appears.
 */
export const Overlay: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 20, maxWidth: 700 }}>
      {SCROLL_AREA_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: 'grid', gap: 8 }}
        >
          <span style={{ fontSize: 'var(--rdk-font-size-label-sm)', color: 'var(--rdk-color-fg-muted)' }}>
            variant={variant}
          </span>
          <ScrollArea
            variant={variant}
            maxHeight='180px'
            style={{ border: '1px solid var(--rdk-color-border-subtle)', borderRadius: 'var(--rdk-radius-md)' }}
          >
            {Array.from({ length: 20 }, (_, i) => (
              <p
                key={i}
                style={{ margin: '8px 12px' }}
              >
                Row {i + 1}
              </p>
            ))}
          </ScrollArea>
        </div>
      ))}
    </div>
  ),
};

/**
 * The fade is a mask, so it dissolves the content instead of painting a gradient over it: a gradient would have
 * to know the surface colour, and a themed page has several.
 */
export const Fade: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 20, maxWidth: 700 }}>
      {(['none', 'y'] as const).map((fade) => (
        <div
          key={fade}
          style={{ display: 'grid', gap: 8 }}
        >
          <span style={{ fontSize: 'var(--rdk-font-size-label-sm)', color: 'var(--rdk-color-fg-muted)' }}>
            fade={fade}
          </span>
          <ScrollArea
            fade={fade}
            maxHeight='180px'
            style={{ border: '1px solid var(--rdk-color-border-subtle)', borderRadius: 'var(--rdk-radius-md)' }}
          >
            {Array.from({ length: 20 }, (_, i) => (
              <p
                key={i}
                style={{ margin: '8px 12px' }}
              >
                Row {i + 1}
              </p>
            ))}
          </ScrollArea>
        </div>
      ))}
    </div>
  ),
};
