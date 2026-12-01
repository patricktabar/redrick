import { Button, type Emphasis, type Tone } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Continue', emphasis: 'solid', tone: 'accent', size: 'md' },
  argTypes: {
    emphasis: { control: 'inline-radio', options: ['solid', 'soft', 'surface', 'outline', 'ghost', 'gradient'] },
    tone: { control: 'inline-radio', options: ['neutral', 'accent', 'danger', 'success', 'warning'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Button
        {...args}
        size='sm'
      >
        Small
      </Button>
      <Button
        {...args}
        size='md'
      >
        Medium
      </Button>
      <Button
        {...args}
        size='lg'
      >
        Large
      </Button>
    </div>
  ),
};

const EMPHASES: Emphasis[] = ['solid', 'soft', 'surface', 'outline', 'ghost'];
const TONES: Tone[] = ['neutral', 'accent', 'danger', 'success', 'warning'];

export const EmphasisMatrix: Story = {
  render: (args) => (
    <table style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th />
          {TONES.map((tone) => (
            <th
              key={tone}
              style={{ padding: '6px 10px', fontSize: 11, textAlign: 'left', opacity: 0.7 }}
            >
              {tone}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {EMPHASES.map((emphasis) => (
          <tr key={emphasis}>
            <th style={{ padding: '6px 10px', fontSize: 11, textAlign: 'left', opacity: 0.7 }}>{emphasis}</th>
            {TONES.map((tone) => (
              <td
                key={tone}
                style={{ padding: 6 }}
              >
                <Button
                  {...args}
                  emphasis={emphasis}
                  tone={tone}
                >
                  {emphasis}
                </Button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

/** The same matrix with colour removed — emphasis must survive greyscale. */
export const EmphasisMatrixGreyscale: Story = {
  ...EmphasisMatrix,
  decorators: [
    (Story) => (
      <div style={{ filter: 'grayscale(1)' }}>
        <Story />
      </div>
    ),
  ],
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12 }}>
      <Button {...args}>Default</Button>
      <Button
        {...args}
        isDisabled
      >
        Disabled
      </Button>
      <Button
        {...args}
        isPending
      >
        Pending
      </Button>
    </div>
  ),
};

export const InContext: Story = {
  render: (args) => (
    <div
      role='group'
      aria-label='Form footer'
      style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
    >
      <Button
        {...args}
        emphasis='ghost'
      >
        Cancel
      </Button>
      <Button
        {...args}
        emphasis='outline'
      >
        Save draft
      </Button>
      <Button {...args}>Publish</Button>
    </div>
  ),
};

/** Pending keeps the box and drops the content: the spinner replaces label and icons. */
export const Pending: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button isPending>Deploy</Button>
      <Button
        isPending
        tone='danger'
        startIcon={<span aria-hidden>!</span>}
      >
        Delete 12 invoices
      </Button>
      <Button
        isPending
        emphasis='outline'
      >
        Save
      </Button>
      <span style={{ fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
        Width is measured from the hidden label
      </span>
    </div>
  ),
};

/** A gradient fill is a surface: the stops come from the tone's ramp, so themes carry it. */
export const Gradient: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap' }}>
      <Button emphasis='gradient'>Upgrade plan</Button>
      <Button
        emphasis='gradient'
        tone='success'
      >
        Approve
      </Button>
      <Button
        emphasis='gradient'
        tone='danger'
      >
        Delete workspace
      </Button>
    </div>
  ),
};
