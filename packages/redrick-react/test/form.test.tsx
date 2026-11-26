import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Form } from '../src/components/form/form.tsx';
import { TextField } from '../src/components/text-field/text-field.tsx';

describe('Form', () => {
  it('renders a form element with the actions footer', () => {
    const { container } = render(
      <Form.Root>
        <Form.Actions>
          <button type='submit'>Save</button>
        </Form.Actions>
      </Form.Root>,
    );
    expect(container.querySelector('form')).toHaveClass('rdk-form');
    expect(container.querySelector('.rdk-form__actions')).toBeInTheDocument();
  });

  it('submits when valid', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <Form.Root onSubmit={onSubmit}>
        <TextField.Root
          name='email'
          type='email'
          defaultValue='a@b.co'
        >
          <TextField.Label>Email</TextField.Label>
          <TextField.Control />
        </TextField.Root>
        <Form.Actions>
          <button type='submit'>Save</button>
        </Form.Actions>
      </Form.Root>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('blocks submission and marks fields invalid when required is empty', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <Form.Root onSubmit={onSubmit}>
        <TextField.Root
          name='email'
          isRequired
        >
          <TextField.Label>Email</TextField.Label>
          <TextField.Control />
        </TextField.Root>
        <Form.Actions>
          <button type='submit'>Save</button>
        </Form.Actions>
      </Form.Root>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    const email = screen.getByLabelText('Email');
    expect(email).toBeInvalid();
    expect(email).toHaveAttribute('required');
  });

  it('announces a form-level error', () => {
    render(
      <Form.Root>
        <Form.Error>Network unreachable</Form.Error>
      </Form.Root>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Network unreachable');
  });
});
