import { Button } from '@patricktabar/redrick-react/button';
import { Form } from '@patricktabar/redrick-react/form';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/Form', component: Form.Root } satisfies Meta<typeof Form.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <form style={{ maxWidth: 420, display: 'grid', gap: 16 }}>
      <TextField.Root
        name='name'
        isRequired
      >
        <TextField.Label>Name</TextField.Label>
        <TextField.Control />
      </TextField.Root>
      <TextField.Root
        name='email'
        type='email'
        isRequired
      >
        <TextField.Label>Email</TextField.Label>
        <TextField.Control />
        <TextField.Description>Used for receipts only.</TextField.Description>
      </TextField.Root>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button emphasis='ghost'>Cancel</Button>
        <Button type='submit'>Save changes</Button>
      </div>
    </form>
  ),
};

export const WithServerError: Story = {
  render: () => (
    <Form.Root style={{ maxWidth: 420, display: 'grid', gap: 16 }}>
      <Form.Error>We could not reach the server. Your changes were not saved.</Form.Error>
      <TextField.Root
        name='email'
        type='email'
      >
        <TextField.Label>Email</TextField.Label>
        <TextField.Control />
      </TextField.Root>
      <Form.Actions>
        <Button type='submit'>Retry</Button>
      </Form.Actions>
    </Form.Root>
  ),
};

/** The form that issues a quote: two fields, one required, and the actions that close it. */
function FormRealContent() {
  const copy = useRealCopy();
  return (
    <Form.Root onSubmit={(event) => event.preventDefault()}>
      <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', maxWidth: 520 }}>
        <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
          {copy.issue.intro}
        </p>
        <TextField.Root
          defaultValue={copy.project.client}
          isRequired
        >
          <TextField.Label>{copy.form.company}</TextField.Label>
          <TextField.Control />
        </TextField.Root>
        <TextField.Root defaultValue='06123456789'>
          <TextField.Label>{copy.form.vat}</TextField.Label>
          <TextField.Control />
        </TextField.Root>
      </div>
      <Form.Actions>
        <Button type='submit'>{copy.issue.submit}</Button>
        <Button
          emphasis='ghost'
          type='reset'
        >
          {copy.actions.cancel}
        </Button>
      </Form.Actions>
    </Form.Root>
  );
}

export const RealContent: Story = { render: () => <FormRealContent /> };
