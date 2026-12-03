import { ClipboardButton } from '@patricktabar/redrick-react/clipboard';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Clipboard',
  component: ClipboardButton,
  args: { value: 'pnpm --filter @patricktabar/redrick-react build' },
} satisfies Meta<typeof ClipboardButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const IconOnly: Story = { args: { iconOnly: true } };

export const CustomLabels: Story = {
  args: { label: 'Copy webhook URL', copiedLabel: 'Webhook copied', iconOnly: false },
};
