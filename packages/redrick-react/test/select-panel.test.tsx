import { fireEvent, render, screen } from '@testing-library/react';
import type { Key } from 'react-aria-components';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectPanel } from '../src/components/select-panel/select-panel.tsx';

const items = [
  { id: 'a', label: 'Design', description: 'Design work', group: 'Labels' },
  { id: 'b', label: 'Bug', description: 'Something broken', group: 'Labels' },
  { id: 'c', label: 'Review', description: 'Waiting on review', group: 'Suggestions' },
];

function renderPanel(props: { multiple?: boolean; showSelected?: boolean; onSelectionChange?: (keys: Set<Key>) => void } = {}) {
  return render(
    <SelectPanel.Root
      items={items}
      selectionMode={props.multiple ? 'multiple' : 'single'}
      showSelected={props.showSelected}
      onSelectionChange={props.onSelectionChange}
      labels={{ selected: 'Selected', empty: 'No results' }}
    >
      <SelectPanel.Label>Labels</SelectPanel.Label>
      <SelectPanel.Trigger />
      <SelectPanel.Popover>
        <SelectPanel.Search />
        <SelectPanel.List />
      </SelectPanel.Popover>
    </SelectPanel.Root>,
  );
}

describe('SelectPanel', () => {
  it('opens from the trigger and renders grouped options', async () => {
    const user = userEvent.setup();
    renderPanel();
    const trigger = screen.getByRole('button', { name: 'Labels' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Design/ })).toBeInTheDocument();
    expect(screen.getByText('Suggestions')).toBeInTheDocument();
  });

  it('filters by label and description and shows the empty state', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByRole('button', { name: 'Labels' }));
    const search = screen.getByRole('searchbox');
    await user.type(search, 'broken');
    expect(screen.getByRole('option', { name: /Bug/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Design/ })).not.toBeInTheDocument();
    await user.type(search, 'zzz');
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('selects one value in single mode and closes', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderPanel({ onSelectionChange });
    const trigger = screen.getByRole('button', { name: 'Labels' });
    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: /Design/ }));
    expect([...onSelectionChange.mock.calls.at(-1)?.[0] as Set<string>]).toEqual(['a']);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Design');
  });

  it('toggles multiple values, keeps the panel open and pins the Selected section', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderPanel({ multiple: true, showSelected: true, onSelectionChange });
    const trigger = screen.getByRole('button', { name: 'Labels' });
    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: /Design/ }));
    await user.click(screen.getByRole('option', { name: /Bug/ }));
    expect([...onSelectionChange.mock.calls.at(-1)?.[0] as Set<string>]).toEqual(['a', 'b']);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Selected')).toBeInTheDocument();
    expect(trigger).toHaveTextContent('2 selected');
  });

  it('closes on Escape, outside pointer down, focus out and when another panel opens', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <SelectPanel.Root items={items}>
          <SelectPanel.Label>First</SelectPanel.Label>
          <SelectPanel.Trigger>First</SelectPanel.Trigger>
          <SelectPanel.Popover>
            <SelectPanel.Search />
            <SelectPanel.List />
          </SelectPanel.Popover>
        </SelectPanel.Root>
        <SelectPanel.Root
          items={items}
        >
          <SelectPanel.Label>Second</SelectPanel.Label>
          <SelectPanel.Trigger>Second</SelectPanel.Trigger>
          <SelectPanel.Popover>
            <SelectPanel.Search />
            <SelectPanel.List />
          </SelectPanel.Popover>
        </SelectPanel.Root>
        <button
          type='button'
          id='outside'
        >
          Outside
        </button>
      </div>,
    );
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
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

    const outside = document.getElementById('outside') as HTMLButtonElement;
    outside.focus();
    fireEvent.focusIn(outside);
    expect(second).toHaveAttribute('aria-expanded', 'false');
  });
});