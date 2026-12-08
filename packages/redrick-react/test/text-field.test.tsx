import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from '../src/components/text-field/text-field.tsx';

describe('TextField', () => {
  it('associates the label with the control', () => {
    render(
      <TextField.Root>
        <TextField.Label>Email</TextField.Label>
        <TextField.Control type='email' />
      </TextField.Root>,
    );
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  });

  it('wires the description into aria-describedby', () => {
    render(
      <TextField.Root>
        <TextField.Label>Email</TextField.Label>
        <TextField.Control />
        <TextField.Description>We never share it</TextField.Description>
      </TextField.Root>,
    );
    const input = screen.getByLabelText('Email');
    const hint = screen.getByText('We never share it');
    expect(input.getAttribute('aria-describedby')).toContain(hint.id);
  });

  it('marks invalid fields and exposes the error text', () => {
    render(
      <TextField.Root isInvalid>
        <TextField.Label>Email</TextField.Label>
        <TextField.Control />
        <TextField.Error>Enter a valid address</TextField.Error>
      </TextField.Root>,
    );
    const input = screen.getByLabelText('Email');
    const error = screen.getByText('Enter a valid address');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('marks required fields', () => {
    render(
      <TextField.Root isRequired>
        <TextField.Label>Name</TextField.Label>
        <TextField.Control />
      </TextField.Root>,
    );
    expect(screen.getByLabelText('Name')).toBeRequired();
  });

  it('can be controlled', async () => {
    const onChange = vi.fn();
    render(
      <TextField.Root
        value='Rio'
        onChange={onChange}
      >
        <TextField.Label>City</TextField.Label>
        <TextField.Control />
      </TextField.Root>,
    );
    await userEvent.type(screen.getByLabelText('City'), '!');
    expect(screen.getByLabelText('City')).toHaveValue('Rio');
    expect(onChange).toHaveBeenLastCalledWith('Rio!');
  });

  it('keeps the consumer className last', () => {
    render(
      <TextField.Root>
        <TextField.Label>X</TextField.Label>
        <TextField.Control className='mine' />
      </TextField.Root>,
    );
    expect(screen.getByLabelText('X').className).toMatch(/mine$/);
  });

  it('reveals a password only when the field asks for it', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <TextField.Root
        type='password'
        revealable
        defaultValue='hunter2'
      >
        <TextField.Label>Password</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>,
    );
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);

    // The value survives the flip: type changes, the field does not reset.
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveValue('hunter2');
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true');

    rerender(
      <TextField.Root
        type='password'
        defaultValue='hunter2'
      >
        <TextField.Label>Password</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(input).toHaveAttribute('type', 'password');
  });

  it('shows the wait inside the field without disabling it', () => {
    render(
      <TextField.Root isPending>
        <TextField.Label>Slug</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>,
    );
    const input = screen.getByLabelText('Slug');
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(input).not.toBeDisabled();
    expect(document.querySelector('.rdk-field__pending')).not.toBeNull();
  });
});
