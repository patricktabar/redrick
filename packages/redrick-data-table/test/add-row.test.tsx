import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableAddRowProps } from '../src/index.ts';

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [{ id: 'a', name: 'Apollo' }];
const columns = [{ accessorKey: 'name' as const, header: 'Name' }];

/** Two fields and a submit, which is all the slot asks of an editor. */
function Editor({ pending, onCancel }: { pending: boolean; onCancel: () => void }) {
  return (
    <div>
      <input aria-label='Name' />
      <input aria-label='Branch' />
      <span data-testid='pending'>{String(pending)}</span>
      <button
        type='submit'
        disabled={pending}
      >
        Create
      </button>
      <button
        type='button'
        onClick={onCancel}
      >
        Cancel
      </button>
    </div>
  );
}

function deferred() {
  let resolve!: (value: boolean | void) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<boolean | void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const renderTable = (addRow?: DataTableAddRowProps) =>
  render(
    <DataTable
      label='Deployments'
      data={rows}
      columns={columns}
      rowHeaderColumn='name'
      getRowId={(row: Row) => row.id}
      addRow={addRow}
    />,
  );

const editor = ({ pending, cancel }: { pending: boolean; cancel: () => void }) => (
  <Editor
    pending={pending}
    onCancel={cancel}
  />
);

describe('DataTable addRow', () => {
  it('renders exactly today\u2019s table when addRow is absent', () => {
    renderTable();
    expect(document.querySelector('.rdk-data-table__add-row')).toBeNull();
    expect(screen.queryByRole('button', { name: 'New deployment' })).toBeNull();
  });

  it('is a real, full-width button at rest', () => {
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm: () => {} });
    const trigger = screen.getByRole('button', { name: 'New deployment' });
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveClass('rdk-data-table__add-row-trigger');
    expect(document.querySelector('form')).toBeNull();
  });

  it('moves focus to the first field on open and hands the editor pending', () => {
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm: () => {} });
    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));

    expect(screen.getByRole('form', { name: 'New deployment' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByTestId('pending')).toHaveTextContent('false');
  });

  it('cancels on Escape without confirming and returns focus to the trigger', () => {
    const onConfirm = vi.fn(() => true);
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm });

    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    fireEvent.keyDown(screen.getByLabelText('Name'), { key: 'Escape' });

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByLabelText('Name')).toBeNull();
    expect(screen.getByRole('button', { name: 'New deployment' })).toHaveFocus();
  });

  it('closes through the editor\u2019s cancel() without appending', () => {
    const onConfirm = vi.fn(() => true);
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm });

    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'New deployment' })).toHaveFocus();
  });

  it('keeps the editor open with the error and the focus after a refused confirm', async () => {
    const onConfirm = vi.fn(() => false);
    renderTable({
      label: 'New deployment',
      renderEditor: editor,
      onConfirm,
      error: 'A deployment named Apollo already exists.',
    });

    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    fireEvent.submit(document.querySelector('form') as HTMLFormElement);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('already exists'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    const slot = document.querySelector('.rdk-data-table__add-row') as HTMLElement;
    expect(slot.contains(document.activeElement)).toBe(true);
  });

  it('treats a rejecting confirm like a refused one', async () => {
    const onConfirm = vi.fn(() => Promise.reject(new Error('offline')));
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm, error: 'Could not save.' });

    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    fireEvent.submit(document.querySelector('form') as HTMLFormElement);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not save.'));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  it('sits outside the grid, so grouping, detail rows and virtualization still own the table', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        rowHeaderColumn='name'
        getRowId={(row: Row) => row.id}
        groupBy={['name']}
        subRow={() => null}
        virtualized
        addRow={{ label: 'New deployment', renderEditor: editor, onConfirm: () => {} }}
      />,
    );

    const slot = document.querySelector('.rdk-data-table__add-row') as HTMLElement;
    expect(slot).not.toBeNull();
    expect(slot.closest('[role="grid"]')).toBeNull();
    expect(document.querySelector('.rdk-data-table')?.contains(slot)).toBe(true);
  });

  it('marks the slot busy while the confirm runs, then closes and focuses the trigger', async () => {
    const gate = deferred();
    const onConfirm = vi.fn(() => gate.promise);
    renderTable({ label: 'New deployment', renderEditor: editor, onConfirm });

    fireEvent.click(screen.getByRole('button', { name: 'New deployment' }));
    fireEvent.submit(document.querySelector('form') as HTMLFormElement);

    const slot = document.querySelector('.rdk-data-table__add-row') as HTMLElement;
    await waitFor(() => expect(slot).toHaveAttribute('aria-busy', 'true'));
    expect(screen.getByTestId('pending')).toHaveTextContent('true');
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();

    gate.resolve(true);

    await waitFor(() => expect(screen.queryByLabelText('Name')).toBeNull());
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(slot).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('button', { name: 'New deployment' })).toHaveFocus();
  });
});
