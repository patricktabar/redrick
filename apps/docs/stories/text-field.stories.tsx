import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/TextField',
  component: TextField.Root,
  args: { isDisabled: false, isRequired: false, isInvalid: false },
  argTypes: {
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
  },
} satisfies Meta<typeof TextField.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <TextField.Root
      {...args}
      style={{ maxWidth: 320 }}
    >
      <TextField.Label>Email</TextField.Label>
      <TextField.Control
        type='email'
        placeholder='you@example.com'
      />
    </TextField.Root>
  ),
};

export const WithDescription: Story = {
  render: (args) => (
    <TextField.Root
      {...args}
      style={{ maxWidth: 320 }}
    >
      <TextField.Label>Work email</TextField.Label>
      <TextField.Control type='email' />
      <TextField.Description>We only use this for billing receipts.</TextField.Description>
    </TextField.Root>
  ),
};

export const Invalid: Story = {
  args: { isInvalid: true },
  render: (args) => (
    <TextField.Root
      {...args}
      style={{ maxWidth: 320 }}
    >
      <TextField.Label>Email</TextField.Label>
      <TextField.Control
        type='email'
        defaultValue='not-an-email'
      />
      <TextField.Error>Enter a valid email address.</TextField.Error>
    </TextField.Root>
  ),
};

export const Required: Story = {
  args: { isRequired: true },
  render: (args) => (
    <TextField.Root
      {...args}
      style={{ maxWidth: 320 }}
    >
      <TextField.Label>Company</TextField.Label>
      <TextField.Control />
    </TextField.Root>
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => (
    <TextField.Root
      {...args}
      style={{ maxWidth: 320 }}
    >
      <TextField.Label>Account ID</TextField.Label>
      <TextField.Control defaultValue='acct_1042' />
    </TextField.Root>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 320 }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TextField.Root
          {...args}
          key={size}
          data-size={size}
        >
          <TextField.Label>{size}</TextField.Label>
          <TextField.Control placeholder={size} />
        </TextField.Root>
      ))}
    </div>
  ),
};
