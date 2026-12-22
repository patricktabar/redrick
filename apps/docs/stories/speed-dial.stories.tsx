import {
  SpeedDial,
  SPEED_DIAL_MAX_ACTIONS,
  type SpeedDialAction,
  type SpeedDialProps,
} from '@patricktabar/redrick-react/speed-dial';
import {
  ACTION_BUTTON_OFFSETS,
  ACTION_BUTTON_POSITIONS,
  ACTION_BUTTON_SIZES,
  IconCopy,
  IconEdit,
  IconLink,
  IconSearch,
  IconTrash,
} from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { controls } from './controls.ts';

const actions: SpeedDialAction[] = [
  { id: 'edit', label: 'Edit', icon: <IconEdit /> },
  { id: 'duplicate', label: 'Duplicate', icon: <IconCopy /> },
  { id: 'find', label: 'Find similar', icon: <IconSearch /> },
  { id: 'delete', label: 'Delete', icon: <IconTrash /> },
];

const meta = {
  title: 'Actions/SpeedDial',
  component: SpeedDial,
  args: { label: 'Item actions', actions },
  argTypes: controls({
    position: { options: ACTION_BUTTON_POSITIONS, description: 'The trigger’s corner; the stack opens away from it.' },
    offset: { options: ACTION_BUTTON_OFFSETS, description: 'Distance from the corner, in spacing steps.' },
    size: ACTION_BUTTON_SIZES,
    label: { type: 'string', description: 'The trigger’s name and the menu’s label.' },
    actions: { type: 'SpeedDialAction[]' },
    onAction: { type: '(id: string) => void' },
  }),
} satisfies Meta<typeof SpeedDial>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A story needs state to show what the choice did, and a component is where a hook may live. */
function InteractiveDial(args: SpeedDialProps) {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div style={{ blockSize: 320 }}>
      <p style={{ margin: 0, maxInlineSize: 380, color: 'var(--rdk-color-fg-muted)' }}>
        {last ? `Chose ${last}.` : 'Open the dial, then press Escape: focus comes back to the button.'}
      </p>
      <SpeedDial
        {...args}
        onAction={setLast}
      />
    </div>
  );
}

/**
 * Four actions, bottom-end, opening upwards. The rows are labelled because four unlabelled icons are a
 * guessing game; the panel is one surface, not four things flying in.
 */
export const Playground: Story = {
  render: (args) => <InteractiveDial {...args} />,
};

/** A dial at the top of the page opens downwards — the placement follows the corner, not a preference. */
export const TopStart: Story = {
  args: { position: 'top-start', label: 'Create' },
  render: (args) => (
    <div style={{ blockSize: 320 }}>
      <SpeedDial {...args} />
    </div>
  ),
};

/** A different icon and a different pair of actions — the trigger is an `ActionButton`, so it takes the same ones. */
export const TwoActions: Story = {
  args: { label: 'New message', icon: <IconEdit /> },
  render: (args) => (
    <div style={{ blockSize: 320 }}>
      <SpeedDial
        {...args}
        actions={[
          { id: 'dm', label: 'Direct message', icon: <IconEdit /> },
          { id: 'link', label: 'Copy a link', icon: <IconLink /> },
        ]}
      />
    </div>
  ),
};

/** One of the four can be unavailable: the row stays in the stack, disabled, rather than disappearing. */
export const WithDisabledAction: Story = {
  args: {
    actions: actions.map((action) => (action.id === 'delete' ? { ...action, isDisabled: true } : action)),
  },
  render: (args) => (
    <div style={{ blockSize: 320 }}>
      <SpeedDial {...args} />
    </div>
  ),
};

/** The rule, stated where people read it: four at most. */
export const TheRule: Story = {
  render: () => (
    <div style={{ blockSize: 320 }}>
      <p style={{ margin: 0, maxInlineSize: 380 }}>
        A speed dial is a short stack — at most {SPEED_DIAL_MAX_ACTIONS}. Beyond that it is a menu, and a menu with a
        button on top of it is a menu with extra steps.
      </p>
      <SpeedDial
        label='Item actions'
        actions={actions}
      />
    </div>
  ),
};

/** The site's card: the component alone, sized for the card stage — no page, no notes, nothing to crop. */
export const Card: Story = {
  args: { label: 'Item actions', actions },
};
