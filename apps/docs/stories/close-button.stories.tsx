import { CloseButton } from '@patricktabar/redrick-react/close-button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/CloseButton', component: CloseButton } satisfies Meta<typeof CloseButton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One dismiss control: three sizes, two surfaces, and a label that changes with the context. */
export const Playground: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', alignItems: 'center' }}>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <CloseButton
            key={size}
            size={size}
            label={`Close (${size})`}
          />
        ))}
        <CloseButton
          variant='solid'
          label='Close (solid)'
        />
        <CloseButton
          isDisabled
          label='Close (disabled)'
        />
      </div>
    </div>
  ),
};
