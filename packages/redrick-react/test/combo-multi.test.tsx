import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox } from '../src/components/combo-box/combo-box.tsx';

const people = [
  { id: 'ada', label: 'Ada Lovelace' },
  { id: 'alan', label: 'Alan Turing' },
  { id: 'grace', label: 'Grace Hopper' },
];

function renderMulti(onSelectionChange = vi.fn()) {
  render(
    <ComboBox.Root
      selectionMode='multiple'
      items={people}
      onSelectionChange={onSelectionChange}
      placeholder='Search people'
    >
      <ComboBox.Label>Assignees</ComboBox.Label>
      <ComboBox.Group>
        <ComboBox.Input />
      </ComboBox.Group>
      <ComboBox.Popover />
    </ComboBox.Root>,
  );
  return { input: screen.getByRole('combobox') as HTMLInputElement, onSelectionChange };
}

describe('ComboBox multiple', () => {
  it('is a combobox that owns a multi-selectable listbox', async () => {
    const user = userEvent.setup();
    const { input } = renderMulti();
    expect(input).toHaveAttribute('role', 'combobox');
    await user.click(input);
    const list = await screen.findByRole('listbox');
    expect(list).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('filters as you type', async () => {
    const user = userEvent.setup();
    const { input } = renderMulti();
    await user.type(input, 'ala');
    expect(input.value).toBe('ala');
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Alan Turing']);
  });

  it('turns a pick into a tag, clears the field and keeps the list open', async () => {
    const user = userEvent.setup();
    const { input, onSelectionChange } = renderMulti();
    await user.type(input, 'ada');
    await user.click(screen.getByRole('option', { name: 'Ada Lovelace' }));

    expect(onSelectionChange).toHaveBeenCalled();
    expect([...onSelectionChange.mock.calls.at(-1)?.[0] as Set<string>]).toEqual(['ada']);
    expect(input.value).toBe('');
    expect(screen.queryByRole('listbox')).not.toBeNull();
  });

  it('says so when nothing matches', async () => {
    const user = userEvent.setup();
    const { input } = renderMulti();
    await user.type(input, 'zzz');
    expect(screen.getByText('No results')).toBeInTheDocument();
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument();
  });
});
