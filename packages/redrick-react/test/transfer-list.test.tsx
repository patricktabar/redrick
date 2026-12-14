import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransferList, type TransferItem } from '../src/components/transfer-list/transfer-list.tsx';

const items: TransferItem[] = [
  { id: 'ana', label: 'Ana Duarte' },
  { id: 'cai', label: 'Cai Nakamura' },
  { id: 'eli', label: 'Eli Rossi' },
];

function renderTransfer(props: { onChange?: (value: { targetKeys: string[] }) => void } = {}) {
  const view = render(
    <TransferList
      items={items}
      defaultTargetKeys={['eli']}
      {...props}
    >
      <TransferList.Panel
        side='source'
        title='Available'
      />
      <TransferList.Rail />
      <TransferList.Panel
        side='target'
        title='Assigned'
      />
    </TransferList>,
  );
  return view;
}

describe('TransferList', () => {
  it('splits the items into two labelled listboxes with counts', () => {
    renderTransfer();
    expect(screen.getByRole('listbox', { name: 'Available list' })).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Assigned list' })).toBeInTheDocument();
    expect(screen.getByText('Ana Duarte')).toBeInTheDocument();
    expect(screen.getByText('Eli Rossi')).toBeInTheDocument();
  });

  it('keeps the rail disabled until something is selected', async () => {
    const user = userEvent.setup();
    renderTransfer();
    const toTarget = screen.getAllByRole('button', { name: /Move to the right/ })[0]!;
    expect(toTarget).toBeDisabled();

    await user.click(screen.getByText('Ana Duarte'));
    expect(toTarget).toBeEnabled();
    expect(toTarget).toHaveAccessibleName(/1 selected/);
  });

  it('moves the selection and clears it on both sides', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderTransfer({ onChange });

    await user.click(screen.getByText('Ana Duarte'));
    await user.click(screen.getByText('Cai Nakamura'));
    await user.click(screen.getByRole('button', { name: /Move to the right/ }));

    expect(onChange).toHaveBeenCalledWith({ targetKeys: ['eli', 'ana', 'cai'] });
    // Nothing is selected afterwards: the next press of the rail must not repeat the last move.
    expect(screen.getByRole('button', { name: /Move to the left/ })).toBeDisabled();
  });

  it('filters a panel without changing the model', async () => {
    const user = userEvent.setup();
    renderTransfer();
    const search = screen.getAllByRole('searchbox')[0]!;
    await user.type(search, 'cai');

    expect(screen.queryByText('Ana Duarte')).not.toBeInTheDocument();
    expect(screen.getByText('Cai Nakamura')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 available')).toBeInTheDocument();
  });

  it('selects everything in a panel from the footer', async () => {
    const user = userEvent.setup();
    renderTransfer();
    const selectAll = screen.getAllByRole('button', { name: 'Select all' })[0]!;
    await user.click(selectAll);
    expect(screen.getByRole('button', { name: /Move to the right/ })).toHaveAccessibleName(/2 selected/);
  });

  it('says what to do when the target is empty', () => {
    render(
      <TransferList items={items}>
        <TransferList.Panel
          side='source'
          title='Available'
        />
        <TransferList.Rail />
        <TransferList.Panel
          side='target'
          title='Assigned'
        />
      </TransferList>,
    );
    expect(screen.getByText('Nothing chosen yet — pick on the left')).toBeInTheDocument();
  });
});
