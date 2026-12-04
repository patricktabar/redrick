import { Marker } from '@patricktabar/redrick-react/marker';
import { Button } from '@patricktabar/redrick-react/button';
import { IconCheck } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Marker',
  component: Marker,
  args: { children: 'Yesterday' },
} satisfies Meta<typeof Marker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A checkpoint: the label names what changed, the action takes the thread back to it. */
export const Checkpoint: Story = {
  args: {
    children: 'Renamed Button to Action',
    icon: <IconCheck />,
    action: <Button size='sm' emphasis='outline' aria-label='Restore to Renamed Button to Action'>Restore</Button>,
  },
};

/** Between turns, as a date rule: no action, no icon. */
export const DateRule: Story = {
  args: { children: 'Today · 14:02' },
};

/** The label variant, for a heading that should not draw a line across the page. */
export const Label: Story = {
  args: { variant: 'label', children: 'Earlier this week' },
};
