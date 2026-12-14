import { Button } from '@patricktabar/redrick-react/button';
import { Tooltip } from '@patricktabar/redrick-react/tooltip';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Overlays/Tooltip', component: Tooltip.Root } satisfies Meta<typeof Tooltip.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Tooltip.Trigger>
      <Button emphasis='outline'>Copy link</Button>
      <Tooltip.Root>Copies the share link to the clipboard</Tooltip.Root>
    </Tooltip.Trigger>
  ),
};

/** The two carets side by side: the wedge is the old one, the rounded one blends into the bubble. */
export const Arrows: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 48, alignItems: 'center' }}>
      <Tooltip.Trigger>
        <Button emphasis='outline'>Rounded</Button>
        <Tooltip.Root>Two fillets and a tip: the bubble grows a peak</Tooltip.Root>
      </Tooltip.Trigger>
      <Tooltip.Trigger>
        <Button emphasis='outline'>Wedge</Button>
        <Tooltip.Root arrow='wedge'>The plain triangle, for dense chrome</Tooltip.Root>
      </Tooltip.Trigger>
    </div>
  ),
};

export const CustomArrow: Story = {
  render: () => (
    <Tooltip.Trigger>
      <Button emphasis='outline'>Cut</Button>
      <Tooltip.Root>
        <Tooltip.Arrow>
          <svg
            width='8'
            height='8'
            viewBox='0 0 8 8'
          >
            <path d='M0 0 L4 4 L8 0 Z' />
          </svg>
        </Tooltip.Arrow>
        Removes the selection
      </Tooltip.Root>
    </Tooltip.Trigger>
  ),
};

/** No arrow: for a tooltip pinned to a region, where a caret would point at nothing. */
export const HideArrow: Story = {
  render: () => (
    <Tooltip.Trigger>
      <Button emphasis='outline'>Delete project</Button>
      <Tooltip.Root hideArrow>Everything in the project goes, including its deployments.</Tooltip.Root>
    </Tooltip.Trigger>
  ),
};

export const Placements: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12 }}>
      {(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
        <Tooltip.Trigger key={placement}>
          <Button emphasis='ghost'>{placement}</Button>
          <Tooltip.Root placement={placement}>Shown on {placement}</Tooltip.Root>
        </Tooltip.Trigger>
      ))}
    </div>
  ),
};

/** A tooltip that explains a number, open on mount so the screenshot pass sees the bubble. */
function TooltipRealContent() {
  const copy = useRealCopy();
  return (
    <Tooltip.Trigger defaultOpen>
      <Button emphasis='outline'>{copy.tip.label}</Button>
      <Tooltip.Root>{copy.tip.body}</Tooltip.Root>
    </Tooltip.Trigger>
  );
}

export const RealContent: Story = { render: () => <TooltipRealContent /> };
