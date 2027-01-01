import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox } from '../src/components/combo-box/combo-box.tsx';

const people = [
  { id: 'ada', label: 'Ada Lovelace' },
  { id: 'alan', label: 'Alan Turing' },
  { id: 'grace', label: 'Grace Hopper' },
];

function renderMulti(onSelectionChange = vi.fn(), labels?: { empty?: string }) {
  render(
    <ComboBox.Root
      selectionMode='multiple'
      items={people}
      onSelectionChange={onSelectionChange}
      labels={labels}
      placeholder='Search people'
    >
      <ComboBox.Label>Assignees</ComboBox.Label>
      <ComboBox.Group>
        <ComboBox.Tags />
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

  // The empty state was declared on the internal context for a release, so `labels.empty` type-checked and did
  // nothing: the root never put the prop into that context. This test is the one that would have caught it —
  // it asserts the word the product passes, not the default that happens to be there.
  it('says nothing matches in the product\'s words', async () => {
    const user = userEvent.setup();
    const { input } = renderMulti(vi.fn(), { empty: 'Nessun risultato' });
    await user.type(input, 'zzz');
    expect(screen.getByText('Nessun risultato')).toBeInTheDocument();
    expect(screen.queryByText('No results')).not.toBeInTheDocument();
  });

  it('renders rich option content while keeping the plain label as the option name and tag', async () => {
    const user = userEvent.setup();
    render(
      <ComboBox.Root
        selectionMode='multiple'
        items={people}
        renderItem={(item) => (
          <div>
            <span>{item.label}</span>
            <span>Rich detail</span>
          </div>
        )}
        removeLabel='Remove'
      >
        <ComboBox.Label>Assignees</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Tags />
          <ComboBox.Input />
        </ComboBox.Group>
        <ComboBox.Popover />
      </ComboBox.Root>,
    );
    const input = screen.getByRole('combobox') as HTMLInputElement;
    await user.type(input, 'ada');
    const option = await screen.findByRole('option', { name: /Ada Lovelace/ });
    expect(option).toHaveTextContent('Rich detail');
    await user.click(option);
    expect(input.value).toBe('');
    expect(document.body.querySelector('.rdk-combobox__tags')?.textContent).toContain('Ada Lovelace');
  });

  it('omits tags when the consumer does not place ComboBox.Tags', async () => {
    const user = userEvent.setup();
    render(
      <ComboBox.Root
        selectionMode='multiple'
        items={people}
        defaultSelectedKeys={['ada']}
      >
        <ComboBox.Label>Assignees</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
        </ComboBox.Group>
        <ComboBox.Popover />
      </ComboBox.Root>,
    );
    expect(document.body.querySelector('.rdk-combobox__tags')).toBeNull();
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('closes on Escape, outside pointer down, focus out and when another multi ComboBox opens', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <ComboBox.Root
          selectionMode='multiple'
          items={people}
        >
          <ComboBox.Label>First</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Tags />
            <ComboBox.Input />
          </ComboBox.Group>
          <ComboBox.Popover />
        </ComboBox.Root>
        <ComboBox.Root
          selectionMode='multiple'
          items={people}
        >
          <ComboBox.Label>Second</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Tags />
            <ComboBox.Input />
          </ComboBox.Group>
          <ComboBox.Popover />
        </ComboBox.Root>
        <button
          type='button'
          id='open-dialog'
        >
          Open dialog
        </button>
      </div>,
    );
    const [first, second] = screen.getAllByRole('combobox') as [HTMLInputElement, HTMLInputElement];
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(first).toHaveAttribute('aria-expanded', 'false');

    await user.click(first);
    await user.click(document.body);
    expect(first).toHaveAttribute('aria-expanded', 'false');

    await user.click(first);
    await user.click(second);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');

    const outside = document.getElementById('open-dialog') as HTMLButtonElement;
    outside.focus();
    fireEvent.focusIn(outside);
    expect(second).toHaveAttribute('aria-expanded', 'false');
  });
});