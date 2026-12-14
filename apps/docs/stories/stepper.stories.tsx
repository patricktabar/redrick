import type { Meta, StoryObj } from '@storybook/react';
import { Stepper, announceStep } from '@patricktabar/redrick-react/stepper';

const meta = {
  title: 'Navigation/Stepper',
  component: Stepper,
  args: { orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const steps = [
  { title: 'Account', description: 'Email and password', status: 'complete' as const },
  { title: 'Payment', description: 'Card, or invoice', status: 'current' as const },
  { title: 'Review', description: 'One last look', status: 'upcoming' as const },
  { title: 'Done', status: 'upcoming' as const },
];

/** The horizontal sequence: a tick, a filled number, muted numbers, and a line that fills as you pass. */
export const Playground: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: 760 }}>
      <Stepper {...args}>
        {steps.map((step, index) => (
          <Stepper.Step
            key={step.title}
            index={index + 1}
            status={step.status}
            title={step.title}
            description={step.description}
          />
        ))}
      </Stepper>
    </div>
  ),
};

/** Vertical is the one for forms: a description per step, and room for an error that stopped the flow. */
export const Vertical: Story = {
  render: () => (
    <div style={{ maxInlineSize: 320 }}>
      <Stepper orientation='vertical'>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
          description='ada@example.com'
        />
        <Stepper.Step
          index={2}
          status='error'
          title='Payment'
          description='The card was declined — try another one'
        />
        <Stepper.Step
          index={3}
          status='upcoming'
          title='Review'
        />
        <Stepper.Step
          index={4}
          status='upcoming'
          title='Done'
        />
      </Stepper>
    </div>
  ),
};

/** A step is a link only where going back is allowed; the rest are text, because a link to nowhere is worse than
 * no link. */
export const Navigable: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxInlineSize: 720 }}>
      <Stepper>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
          href='#account'
        />
        <Stepper.Step
          index={2}
          status='complete'
          title='Payment'
          href='#payment'
        />
        <Stepper.Step
          index={3}
          status='current'
          title='Review'
        />
        <Stepper.Step
          index={4}
          status='upcoming'
          title='Done'
        />
      </Stepper>
      <code style={{ fontSize: 12, color: 'var(--rdk-color-fg-muted)' }}>
        {announceStep(3, 4, 'Review')}
      </code>
    </div>
  ),
};
