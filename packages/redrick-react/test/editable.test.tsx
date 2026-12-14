import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Editable } from '../src/components/editable/editable.tsx';

function renderEditable(props: Partial<Parameters<typeof Editable>[0]> = {}) {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const view = render(
    <Editable
      defaultValue='Quarterly review'
      onCommit={onCommit}
      onCancel={onCancel}
      aria-label='Document title'
      {...props}
    >
      <Editable.Preview />
      <Editable.Input />
    </Editable>,
  );
  return { ...view, onCommit, onCancel };
}

describe('Editable', () => {
  it('shows the value as a button, and opens the field on click', async () => {
    const user = userEvent.setup();
    renderEditable();
    const preview = screen.getByRole('button', { name: 'Quarterly review' });
    expect(preview).toBeInTheDocument();

    await user.click(preview);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('Quarterly review');
    expect(input).toHaveFocus();
  });

  it('commits on Enter and returns the focus to the preview', async () => {
    const user = userEvent.setup();
    const { onCommit } = renderEditable();
    await user.click(screen.getByRole('button'));
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'Q4 review{Enter}');

    expect(onCommit).toHaveBeenCalledWith('Q4 review');
    const preview = screen.getByRole('button', { name: 'Q4 review' });
    expect(preview).toHaveFocus();
  });

  it('reverts on Escape and says so', async () => {
    const user = userEvent.setup();
    const { onCancel, onCommit } = renderEditable();
    await user.click(screen.getByRole('button'));
    await user.type(screen.getByRole('textbox'), ' and more{Escape}');

    expect(onCancel).toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveTextContent('Quarterly review');
  });

  it('commits on blur when submitMode is both', async () => {
    const user = userEvent.setup();
    const { onCommit } = renderEditable();
    await user.click(screen.getByRole('button'));
    await user.type(screen.getByRole('textbox'), '!');
    await user.tab();

    expect(onCommit).toHaveBeenCalledWith('Quarterly review!');
  });

  it('keeps the editor open when validation refuses the value', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(
      <Editable
        defaultValue='Quarterly review'
        onCommit={onCommit}
        onValidate={(next) => (next.trim().length < 3 ? 'Too short' : undefined)}
      >
        <Editable.Preview />
        <Editable.Input />
      </Editable>,
    );
    await user.click(screen.getByRole('button'));
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'Q4{Enter}');

    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('does not open when disabled, and cannot be reached', async () => {
    const user = userEvent.setup();
    renderEditable({ isDisabled: true });
    const preview = screen.getByRole('button');
    expect(preview).toBeDisabled();
    await user.click(preview);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('belongs to the tab order as one button, not as a text field', () => {
    renderEditable();
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
