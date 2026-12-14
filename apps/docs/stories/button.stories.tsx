import { Button, BUTTON_EMPHASES, BUTTON_SHAPES, BUTTON_SIZES, BUTTON_TONES } from '@patricktabar/redrick-react/button';
import { IconCheck, IconMore, IconPlus, IconSearch, IconX } from '@patricktabar/redrick-react/icons';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Continue', emphasis: 'solid', tone: 'accent', size: 'md' },
  argTypes: controls({
    emphasis: BUTTON_EMPHASES,
    tone: BUTTON_TONES,
    size: BUTTON_SIZES,
    shape: BUTTON_SHAPES,
    isDisabled: { control: 'boolean' },
  }),
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      {BUTTON_SIZES.map((size) => (
        <Button
          key={size}
          {...args}
          size={size}
          style={{ flex: 'none' }}
        >
          {size}
        </Button>
      ))}
    </div>
  ),
};

const EMPHASES = BUTTON_EMPHASES;
const TONES = BUTTON_TONES;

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
      {/* Reachable on purpose: a disabled control that cannot be focused cannot say why it is disabled. */}
      <Button
        {...args}
        isDisabled
        isFocusableWhenDisabled
        aria-describedby='publish-hint'
      >
        Disabled, explainable
      </Button>
      <span
        id='publish-hint'
        style={{ alignSelf: 'center', fontSize: 'var(--rdk-font-size-body-sm)', color: 'var(--rdk-color-fg-muted)' }}
      >
        Ask an admin for the publish permission
      </span>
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

/**
 * Icon-only: same control ladder, square box. `aria-label` is the name — a button with an icon and no
 * text has nothing else to announce.
 */
export const IconOnly: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      {BUTTON_SIZES.map((size) => (
        <div
          key={size}
          style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'center' }}
        >
          <Button
            isIconOnly
            size={size}
            emphasis='ghost'
            aria-label='Add'
            startIcon={<IconPlus />}
          />
          <Button
            isIconOnly
            size={size}
            emphasis='outline'
            aria-label='Search'
            startIcon={<IconSearch />}
          />
          <Button
            isIconOnly
            size={size}
            emphasis='solid'
            aria-label='Confirm'
            startIcon={<IconCheck />}
          />
          <Button
            isIconOnly
            size={size}
            shape='circle'
            emphasis='ghost'
            aria-label='More'
            startIcon={<IconMore />}
          />
          <Button
            isIconOnly
            size={size}
            shape='circle'
            emphasis='solid'
            tone='danger'
            aria-label='Dismiss'
            startIcon={<IconX />}
          />
          <Button
            size={size}
            startIcon={<IconPlus />}
          >
            Add workspace
          </Button>
        </div>
      ))}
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

/**
 * The action row of a real quote screen: one primary, one outline, one ghost, and the sentence that says
 * what happens next. The strings come from the language toolbar.
 */
function ButtonRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--rdk-space-200)', alignItems: 'center' }}>
        <Button emphasis='solid'>{copy.actions.send}</Button>
        <Button emphasis='outline'>{copy.actions.saveDraft}</Button>
        <Button emphasis='ghost'>{copy.actions.cancel}</Button>
      </div>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.practice.next} · {copy.practice.amount}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <ButtonRealContent /> };
