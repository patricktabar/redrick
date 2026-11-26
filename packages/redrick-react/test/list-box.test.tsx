import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ListBox } from '../src/components/list-box/list-box.tsx';

const renderList = (onAction?: (key: string) => void) =>
  render(
    <ListBox.Root
      aria-label='Projects'
      selectionMode='single'
      onAction={onAction as never}
    >
      <ListBox.Item id='1'>Apollo</ListBox.Item>
      <ListBox.Item id='2'>Borealis</ListBox.Item>
      <ListBox.Separator />
      <ListBox.Item
        id='3'
        isDisabled
      >
        Archived
      </ListBox.Item>
    </ListBox.Root>,
  );

describe('ListBox', () => {
  it('renders a labelled listbox with options', () => {
    renderList();
    expect(screen.getByRole('listbox', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('selects an option on click', async () => {
    renderList();
    const option = screen.getByRole('option', { name: 'Borealis' });
    await userEvent.click(option);
    expect(option).toHaveAttribute('aria-selected', 'true');
  });

  it('fires onAction with the key', async () => {
    const onAction = vi.fn();
    renderList(onAction);
    await userEvent.click(screen.getByRole('option', { name: 'Apollo' }));
    expect(onAction.mock.calls[0]?.[0]).toBe('1');
  });

  it('does not select disabled options', async () => {
    renderList();
    const disabled = screen.getByRole('option', { name: 'Archived' });
    await userEvent.click(disabled);
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    expect(disabled).not.toHaveAttribute('aria-selected', 'true');
  });
});
