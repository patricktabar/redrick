import { Banner, BANNER_EMPHASES, BANNER_TONES } from '@patricktabar/redrick-react/banner';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Feedback & status/Banner',
  component: Banner,
  args: { tone: 'info', emphasis: 'soft', children: 'Your trial ends in 5 days.', dismissible: false },
  argTypes: controls({
    tone: BANNER_TONES,
    emphasis: BANNER_EMPHASES,
    dismissible: { control: 'boolean' },
    onDismiss: { type: '() => void', description: 'Called when the reader dismisses the banner.' },
    title: { type: 'ReactNode' },
    action: { type: 'ReactNode' },
  }),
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

/** A warning with the sentence a person would actually write, and one action that fixes it. */
function BannerRealContent() {
  const copy = useRealCopy();
  return (
    <Banner
      tone='warning'
      title={copy.banner.title}
      action={<Button emphasis='outline'>{copy.banner.action}</Button>}
    >
      {copy.banner.body}
    </Banner>
  );
}

export const RealContent: Story = { render: () => <BannerRealContent /> };
