import { SplitButton } from '@patricktabar/redrick-react/split-button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SplitButton',
  component: SplitButton,
  args: {
    label: 'Deploy',
    items: [
      { id: 'rollback', label: 'Roll back' },
      { id: 'redeploy', label: 'Redeploy last build' },
      { id: 'history', label: 'Deployment history' },
    ],
  },
} satisfies Meta<typeof SplitButton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** On the right, where page-level actions live — the menu then opens under the toggle, not flipped. */
export const Playground: Story = {
  render: (args) => (
    <div style={{ display: 'flex', justifyContent: 'flex-end', inlineSize: 420 }}>
      <SplitButton {...args} />
    </div>
  ),
};

export const Outline: Story = { args: { emphasis: 'outline', label: 'Export' } };

export const Small: Story = { args: { size: 'sm', label: 'Merge' } };

export const Disabled: Story = { args: { isDisabled: true } };

/** Both halves take the pill, and the seam stays: the inner edges are still square. */
export const Pill: Story = {
  args: { shape: 'pill', label: 'Deploy' },
};
