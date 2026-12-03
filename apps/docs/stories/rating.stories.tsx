import { Rating } from '@patricktabar/redrick-react/rating';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Components/Rating',
  component: Rating,
  // `label` is required, so the stories that only render must still satisfy the type.
  args: { label: 'Quality' },
} satisfies Meta<typeof Rating>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { label: 'Quality', defaultValue: 3 },
};

/** The value follows the choice; nothing is sent until the reader is done. */
export const Controlled: Story = {
  render: () => {
    const Panel = () => {
      const [value, setValue] = useState<number | null>(null);
      return (
        <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
          <Rating
            label='How was the deploy?'
            value={value}
            onValueChange={setValue}
          />
          <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
            {value ? `${value} of 5` : 'Not rated yet'}
          </p>
        </div>
      );
    };
    return <Panel />;
  },
};

/** A rating already given: readable, not editable. */
export const ReadOnly: Story = {
  args: { label: 'Average rating', defaultValue: 4, isReadOnly: true },
};

/** An average: 4.5 draws four stars and half of the fifth. */
export const Average: Story = {
  args: { label: 'Average rating · 128 reviews', defaultValue: 4.5, isReadOnly: true },
};

export const AverageLow: Story = {
  args: { label: 'Average rating · 34 reviews', defaultValue: 3.5, isReadOnly: true },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      <Rating size='sm' label='Small' defaultValue={2} />
      <Rating size='md' label='Medium' defaultValue={3} />
      <Rating size='lg' label='Large' defaultValue={4} />
    </div>
  ),
};

export const Max: Story = {
  args: { label: 'Severity (1–3)', max: 3, defaultValue: 2 },
};

export const Disabled: Story = {
  args: { label: 'Quality', defaultValue: 3, isDisabled: true },
};
