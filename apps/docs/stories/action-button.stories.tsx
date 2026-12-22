import {
  ActionButton,
  ActionButtonGroup,
  ACTION_BUTTON_EMPHASES,
  ACTION_BUTTON_OFFSETS,
  ACTION_BUTTON_POSITIONS,
  ACTION_BUTTON_SIZES,
  ACTION_BUTTON_TONES,
} from '@patricktabar/redrick-react/action-button';
import { IconCopy, IconEdit, IconMore, IconSearch, IconX } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Actions/ActionButton',
  component: ActionButton,
  args: { label: 'More actions', icon: <IconMore /> },
  argTypes: controls({
    tone: ACTION_BUTTON_TONES,
    emphasis: ACTION_BUTTON_EMPHASES,
    size: ACTION_BUTTON_SIZES,
    position: {
      options: ACTION_BUTTON_POSITIONS,
      description: 'Pins the button to a viewport corner. Unset, it is the plain button in flow.',
    },
    offset: { options: ACTION_BUTTON_OFFSETS, description: 'Distance from the corner, in spacing steps.' },
    extended: {
      type: 'boolean',
      description: 'Shows the label next to the icon; collapses to the square below 640px.',
    },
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

/**
 * Floating: the same button, `position: fixed` in the bottom-end corner, 16px in. Scroll the pane — it stays
 * where it is, because a button that moves is a button you have to find twice.
 */
export const Floating: Story = {
  render: () => (
    <div style={{ blockSize: 280, overflow: 'auto', border: '1px solid var(--rdk-color-border-subtle)' }}>
      <div style={{ blockSize: 900, padding: 'var(--rdk-space-400)' }}>
        <p style={{ marginBlock: 0, maxInlineSize: 380 }}>
          The corner is logical: in an Arabic page `bottom-end` is the bottom-left one. The gap is a spacing step, and
          the platform's safe-area inset is added on top of it.
        </p>
        <ActionButton
          position='bottom-end'
          emphasis='solid'
          tone='accent'
          label='Compose'
          icon={<IconEdit />}
        />
      </div>
    </div>
  ),
};

/** The other three corners, at one offset — a spacing step, not a pixel value. */
export const Corners: Story = {
  render: () => (
    <div style={{ blockSize: 280, border: '1px solid var(--rdk-color-border-subtle)' }}>
      {ACTION_BUTTON_POSITIONS.map((position) => (
        <ActionButton
          key={position}
          position={position}
          offset='600'
          emphasis='outline'
          label={position}
          icon={<IconMore />}
        />
      ))}
    </div>
  ),
};

/** Extended: the icon and the label it always had, now visible. Below 640px it is the square again. */
export const Extended: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-300)' }}>
      <ActionButton
        extended
        emphasis='solid'
        tone='accent'
        label='New message'
        icon={<IconEdit />}
      />
      <ActionButton
        extended
        emphasis='outline'
        label='Share'
        icon={<IconCopy />}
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

/** The site's card: the component alone, sized for the card stage — no page, no notes, nothing to crop. */
export const Card: Story = {
  render: () => <ActionButton label='Search' icon={<IconSearch />} />,
};
