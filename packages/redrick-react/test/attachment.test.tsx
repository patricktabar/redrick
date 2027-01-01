import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Attachment, type AttachmentState } from '../src/components/attachment/attachment.tsx';

describe('Attachment', () => {
  it('draws the file name, its meta line and its state', () => {
    render(
      <Attachment
        name='research-summary.pdf'
        meta='PDF · 2.4 MB'
        state='done'
      />,
    );
    const chip = document.querySelector('.rdk-attachment');
    expect(chip).toHaveAttribute('data-state', 'done');
    expect(screen.getByText('research-summary.pdf')).toBeInTheDocument();
    expect(screen.getByText('PDF · 2.4 MB')).toBeInTheDocument();
  });

  it('writes the state in words when no meta is passed', () => {
    render(
      <Attachment
        name='notes.md'
        state='error'
      />,
    );
    expect(screen.getByText('Upload failed')).toBeInTheDocument();
  });

  it('names the remove button for the file', async () => {
    const onRemove = vi.fn();
    render(
      <Attachment
        name='report.pdf'
        state='done'
        onRemove={onRemove}
      />,
    );
    const remove = screen.getByRole('button', { name: 'Remove report.pdf' });
    await userEvent.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('offers cancel while uploading, and not remove', async () => {
    const onCancel = vi.fn();
    const onRemove = vi.fn();
    render(
      <Attachment
        name='report.pdf'
        state='uploading'
        onCancel={onCancel}
        onRemove={onRemove}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Remove report.pdf' })).not.toBeInTheDocument();
    const cancel = screen.getByRole('button', { name: 'Cancel uploading report.pdf' });
    await userEvent.click(cancel);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('renders retry only in error and only when asked', async () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <Attachment
        name='report.pdf'
        state='done'
        onRetry={onRetry}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Retry report.pdf' })).not.toBeInTheDocument();

    rerender(
      <Attachment
        name='report.pdf'
        state='error'
        onRetry={onRetry}
      />,
    );
    const retry = screen.getByRole('button', { name: 'Retry report.pdf' });
    expect(retry).toHaveAttribute('data-rdk-part', 'attachment__retry');
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <Attachment
        name='report.pdf'
        state='error'
      />,
    );
    expect(screen.queryByRole('button', { name: 'Retry report.pdf' })).not.toBeInTheDocument();
  });

  it('keeps remove beside retry in error', async () => {
    const onRetry = vi.fn();
    const onRemove = vi.fn();
    render(
      <Attachment
        name='report.pdf'
        state='error'
        onRetry={onRetry}
        onRemove={onRemove}
      />,
    );
    expect(screen.getByRole('button', { name: 'Retry report.pdf' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove report.pdf' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRetry).not.toHaveBeenCalled();
  });

  it('hands keyboard focus from Retry to Cancel when the retry starts', async () => {
    function Retrying() {
      const [state, setState] = useState<AttachmentState>('error');
      return (
        <Attachment
          name='report.pdf'
          state={state}
          onRetry={() => setState('uploading')}
          onCancel={() => setState('error')}
          onRemove={() => {}}
        />
      );
    }

    render(<Retrying />);
    const retry = screen.getByRole('button', { name: 'Retry report.pdf' });
    retry.focus();
    expect(retry).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    const cancel = screen.getByRole('button', { name: 'Cancel uploading report.pdf' });
    // Same DOM node in the primary slot: focus is never dropped to the document while the row retries.
    expect(cancel).toBe(retry);
    expect(cancel).toHaveFocus();
    expect(document.querySelector('.rdk-attachment')).toHaveAttribute('data-state', 'uploading');
  });

  it('activates retry from the keyboard with Space', async () => {
    const onRetry = vi.fn();
    render(
      <Attachment
        name='report.pdf'
        state='error'
        onRetry={onRetry}
      />,
    );
    const retry = screen.getByRole('button', { name: 'Retry report.pdf' });
    retry.focus();
    await userEvent.keyboard(' ');
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
