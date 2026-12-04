import { Persona } from '@patricktabar/redrick-react/persona';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { Status } from '@patricktabar/redrick-react/status';
import { IconMore } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Persona',
  component: Persona,
  args: { name: 'Ada Lovelace', description: 'Platform · London', initials: 'AL', presence: 'online' },
} satisfies Meta<typeof Persona>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every step of the avatar ladder, with the typography following it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <Persona key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** The four states. The dot carries the colour, the word carries the meaning. */
export const Presence: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      {(['online', 'away', 'busy', 'offline'] as const).map((presence) => (
        <Persona key={presence} {...args} presence={presence} name={presence.charAt(0).toUpperCase() + presence.slice(1)} />
      ))}
    </div>
  ),
};

/** A roster: the shape this component exists for. */
export const Roster: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 1, inlineSize: 420, background: 'var(--rdk-color-border-subtle)' }}>
      {[
        ['Ada Lovelace', 'Platform · London', 'AL', 'online', 'Owner'],
        ['Grace Hopper', 'Compilers · Remote', 'GH', 'busy', 'Admin'],
        ['Alan Turing', 'Research · Cambridge', 'AT', 'away', 'Member'],
        ['Katherine Johnson', 'Data · Hampton', 'KJ', 'offline', 'Member'],
      ].map(([name, description, initials, presence, role]) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)', padding: 'var(--rdk-space-200) var(--rdk-space-300)', background: 'var(--rdk-color-bg-surface)' }}>
          <Persona
            name={name}
            description={description}
            initials={initials}
            presence={presence as 'online'}
            style={{ flex: 1 }}
            trailing={
              <>
                <Status label={role} tone='neutral' />
                <ActionButton label={`Actions for ${name}`} icon={<IconMore />} />
              </>
            }
          />
        </div>
      ))}
    </div>
  ),
};

/** Vertical: a profile card rather than a row. */
export const Vertical: Story = {
  args: { layout: 'vertical', size: 'xl', name: 'Ada Lovelace', description: 'First programmer · 1815–1852', initials: 'AL' },
};
