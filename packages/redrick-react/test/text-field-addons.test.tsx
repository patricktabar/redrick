import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from '../src/components/text-field/index.ts';

describe('TextField addons and clear', () => {
  it('renders prefix and suffix inside one group', () => {
    render(
      <TextField.Root defaultValue='1200'>
        <TextField.Label>Budget</TextField.Label>
        <TextField.Group>
          <TextField.Addon side='start'>$</TextField.Addon>
          <TextField.Control />
          <TextField.Addon side='end'>USD</TextField.Addon>
        </TextField.Group>
      </TextField.Root>,
    );
    expect(screen.getByText('$')).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(document.querySelectorAll('.rdk-field__group')).toHaveLength(1);
  });

  it('offers a clear button only when there is a value, and empties the field', () => {
    const onChange = vi.fn();
    render(
      <TextField.Root
        defaultValue='Apollo'
        onChange={onChange}
      >
        <TextField.Label>Project</TextField.Label>
        <TextField.Group>
          <TextField.Control />
          <TextField.Clear />
        </TextField.Group>
      </TextField.Root>,
    );
    const clear = screen.getByRole('button', { name: 'Clear' });
    fireEvent.click(clear);
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('renders no clear button for an empty field', () => {
    render(
      <TextField.Root>
        <TextField.Label>Project</TextField.Label>
        <TextField.Group>
          <TextField.Control />
          <TextField.Clear />
        </TextField.Group>
      </TextField.Root>,
    );
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });
});
