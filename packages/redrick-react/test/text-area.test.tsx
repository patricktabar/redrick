import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextArea } from '../src/components/text-area/text-area.tsx';

describe('TextArea', () => {
  it('associates the label and renders a textarea', () => {
    render(
      <TextArea.Root>
        <TextArea.Label>Notes</TextArea.Label>
        <TextArea.Control rows={4} />
      </TextArea.Root>,
    );
    const el = screen.getByLabelText('Notes');
    expect(el.tagName).toBe('TEXTAREA');
    expect(el).toHaveAttribute('rows', '4');
  });

  it('accepts multi-line input', async () => {
    const onChange = vi.fn();
    render(
      <TextArea.Root onChange={onChange}>
        <TextArea.Label>Notes</TextArea.Label>
        <TextArea.Control />
      </TextArea.Root>,
    );
    await userEvent.type(screen.getByLabelText('Notes'), 'line one{enter}line two');
    expect(onChange).toHaveBeenLastCalledWith('line one\nline two');
  });

  it('wires hint and error the same way as TextField', () => {
    render(
      <TextArea.Root isInvalid>
        <TextArea.Label>Notes</TextArea.Label>
        <TextArea.Control />
        <TextArea.Error>Too long</TextArea.Error>
      </TextArea.Root>,
    );
    const el = screen.getByLabelText('Notes');
    expect(el).toHaveAttribute('aria-invalid', 'true');
    expect(el.getAttribute('aria-describedby')).toContain(screen.getByText('Too long').id);
  });
});
