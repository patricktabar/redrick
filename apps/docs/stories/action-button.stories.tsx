import {
  ActionButton,
  ActionButtonGroup,
  ACTION_BUTTON_EMPHASES,
  ACTION_BUTTON_SIZES,
  ACTION_BUTTON_TONES,
} from '@patricktabar/redrick-react/action-button';
import { IconCopy, IconMore, IconSearch, IconX } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Components/ActionButton',
  component: ActionButton,
  args: { label: 'More actions', icon: <IconMore /> },
  argTypes: controls({
    tone: ACTION_BUTTON_TONES,
    emphasis: ACTION_BUTTON_EMPHASES,
    size: ACTION_BUTTON_SIZES,
    label: { type: 'string', description: 'The accessible name — required, since the button shows only an icon.' },
    icon: { type: 'ReactNode' },
    onPress: { type: '() => void' },
  }),
} satisfies Meta<typeof ActionButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: the square body follows the control ladder, so the hit area is never a lie. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)' }}>
      <ActionButton
        size='sm'
        label='Search'
        icon={<IconSearch />}
      />
      <ActionButton
        label='Search'
        icon={<IconSearch />}
      />
      <ActionButton
        size='lg'
        label='Search'
        icon={<IconSearch />}
      />
    </div>
  ),
};

/** A row of actions on the same object: one edge, three hit areas. */
export const Group: Story = {
  render: () => (
    <ActionButtonGroup label='Row actions'>
      <ActionButton
        label='Copy link'
        icon={<IconCopy />}
      />
      <ActionButton
        label='Search'
        icon={<IconSearch />}
      />
      <ActionButton
        label='Delete'
        icon={<IconX />}
        tone='danger'
      />
    </ActionButtonGroup>
  ),
};

export const PillGroup: Story = {
  render: () => (
    <ActionButtonGroup
      label='Row actions'
      shape='pill'
    >
      <ActionButton
        label='Copy link'
        icon={<IconCopy />}
      />
      <ActionButton
        label='More'
        icon={<IconMore />}
      />
    </ActionButtonGroup>
  ),
};
