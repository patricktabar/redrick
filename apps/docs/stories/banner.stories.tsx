import { Banner } from '@patricktabar/redrick-react/banner';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Banner',
  component: Banner,
  args: { tone: 'info', emphasis: 'soft', children: 'Your trial ends in 5 days.', dismissible: false },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] },
    emphasis: { control: 'inline-radio', options: ['soft', 'outline'] },
    dismissible: { control: 'boolean' },
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithTitle: Story = {
  args: { tone: 'danger', title: 'Payment failed', children: 'We could not charge your card ending 4242.' },
};

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 10, maxWidth: 520 }}>
      <Banner
        {...args}
        tone='info'
      >
        Scheduled maintenance on Sunday 02:00 UTC.
      </Banner>
      <Banner
        {...args}
        tone='success'
      >
        Your export is ready to download.
      </Banner>
      <Banner
        {...args}
        tone='warning'
      >
        You are using 90% of your storage.
      </Banner>
      <Banner
        {...args}
        tone='danger'
      >
        Payment failed — update your card.
      </Banner>
    </div>
  ),
};

export const Dismissible: Story = {
  args: { dismissible: true, onDismiss: () => {} },
};

export const Outline: Story = {
  args: { emphasis: 'outline', tone: 'warning', children: 'Two seats are unassigned.' },
};
