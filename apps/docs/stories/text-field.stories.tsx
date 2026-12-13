import { TextField } from '@patricktabar/redrick-react/text-field';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/TextField',
  component: TextField.Root,
  args: { isDisabled: false, isRequired: false, isInvalid: false },
  argTypes: controls({
    size: CONTROL_SIZES,
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
  }),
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

/** A field waiting on the server: still editable, visibly busy. `isPending` draws the spinner itself. */
export const Pending: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', maxWidth: 320 }}>
      <TextField.Root
        isPending
        defaultValue='apollo'
        aria-label='Workspace slug'
      >
        <TextField.Label>Workspace slug</TextField.Label>
        <TextField.Group>
          <TextField.Addon>acme.app/</TextField.Addon>
          <TextField.Control />
        </TextField.Group>
        <TextField.Description>Checking whether this slug is taken…</TextField.Description>
      </TextField.Root>
    </div>
  ),
};

/**
 * A password field that can show what it holds. `revealable` adds the toggle and keeps the value; the
 * decision to allow it stays with the product, which is why it is opt-in.
 */
export const Password: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <TextField.Root
        type='password'
        revealable
        defaultValue='correct-horse-battery'
        aria-label='Password'
      >
        <TextField.Label>Password</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>
    </div>
  ),
};

/** Three fields from a real form: one filled, one refusing a value, one with a long hint. */
function TextFieldRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxWidth: 560 }}>
      <TextField.Root
        defaultValue={copy.project.client}
        isRequired
      >
        <TextField.Label>{copy.form.company}</TextField.Label>
        <TextField.Control />
        <TextField.Description>{copy.form.companyHint}</TextField.Description>
      </TextField.Root>
      <TextField.Root
        defaultValue='061234567'
        isInvalid
      >
        <TextField.Label>{copy.form.vat}</TextField.Label>
        <TextField.Control />
        <TextField.Error>{copy.form.vatError}</TextField.Error>
      </TextField.Root>
      <TextField.Root defaultValue={copy.project.address}>
        <TextField.Label>{copy.form.address}</TextField.Label>
        <TextField.Control />
        <TextField.Description>{copy.form.addressHint}</TextField.Description>
      </TextField.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <TextFieldRealContent /> };
