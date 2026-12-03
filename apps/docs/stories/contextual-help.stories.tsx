import { ContextualHelp } from '@patricktabar/redrick-react/contextual-help';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/ContextualHelp',
  component: ContextualHelp,
  // `title` and `children` are required, so the story that only renders must still satisfy the type.
  args: { title: 'What counts as a deployment?', children: 'A build promoted to an environment.' },
} satisfies Meta<typeof ContextualHelp>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    title: 'What counts as a deployment?',
    children:
      'A build promoted to an environment. Preview environments count; local builds and failed promotions do not.',
  },
};

/** Beside a label: the question mark is a line of text tall, not a toolbar button. */
export const BesideALabel: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-100)' }}>
      <span style={{ fontFamily: 'var(--rdk-font-family-label-md)', fontSize: 'var(--rdk-font-size-label-md)' }}>
        Retention window
      </span>
      <ContextualHelp
        title='Retention window'
        link={<a href='#docs'>Read the retention policy</a>}
      >
        Logs are kept for 30 days on the team plan and 90 days on enterprise. Deleting a project deletes its
        logs immediately.
      </ContextualHelp>
    </div>
  ),
};
