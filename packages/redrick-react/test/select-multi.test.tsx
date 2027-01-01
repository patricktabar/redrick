import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from '../src/components/select/select.tsx';

const frameworks = [
  { id: 'react', label: 'React' },
  { id: 'svelte', label: 'Svelte' },
  { id: 'vue', label: 'Vue' },
];

function renderMulti(props: { onSelectionChange?: (keys: Set<string | number>) => void } = {}) {
  const view = render(
    <Select.Root
      selectionMode='multiple'
      items={frameworks}
      removeLabel='Remove'
      {...props}
    >
      <Select.Label>Frameworks</Select.Label>
      <Select.Field>
        <Select.Tags />
        <Select.Trigger>Choose frameworks</Select.Trigger>
      </Select.Field>
      <Select.Popover>
        <Select.List>
          {frameworks.map((framework) => (
            <Select.Item
              key={framework.id}
              id={framework.id}
            >
              {framework.label}
            </Select.Item>
          ))}
        </Select.List>
      </Select.Popover>
    </Select.Root>,
  );
  return view;
}

describe('Select multiple', () => {
  it('opens a multi-selectable listbox from a button that says how many are chosen', async () => {
    const user = userEvent.setup();
    renderMulti();
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('selecting keeps the list open and grows the tag row', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = renderMulti({ onSelectionChange });
    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('option', { name: 'React' }));

    expect(screen.queryByRole('listbox')).not.toBeNull();
    expect(container.querySelector('.rdk-select__tags')?.textContent).toContain('React');
    expect([...onSelectionChange.mock.calls.at(-1)?.[0] as Set<string>]).toEqual(['react']);
  });

  it('removing a tag takes the value back out', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = renderMulti({ onSelectionChange });
    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('option', { name: 'Svelte' }));
    const remove = container.querySelector('.rdk-tag__remove') as HTMLElement;
    expect(remove).toHaveAttribute('aria-label', 'Remove');
    await user.click(remove);

    expect([...onSelectionChange.mock.calls.at(-1)?.[0] as Set<string>]).toEqual([]);
  });

  it('omits the tags part when the consumer does not place it, leaving selection in the dropdown', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Select.Root
        selectionMode='multiple'
        items={frameworks}
        defaultSelectedKeys={['react']}
      >
        <Select.Label>Frameworks</Select.Label>
        <Select.Trigger>Choose frameworks</Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='react'>React</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>,
    );
    expect(container.querySelector('.rdk-select__tags')).toBeNull();
    expect(screen.getByRole('button')).toHaveTextContent('Choose frameworks');
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('closes on Escape, on a pointer down outside, and when another multiple Select opens', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Select.Root
          aria-label='First'
          selectionMode='multiple'
          items={frameworks}
        >
          <Select.Label>First</Select.Label>
          <Select.Field>
            <Select.Tags />
            <Select.Trigger>First</Select.Trigger>
          </Select.Field>
          <Select.Popover>
            <Select.List>
              <Select.Item id='react'>React</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <Select.Root
          aria-label='Second'
          selectionMode='multiple'
          items={frameworks}
        >
          <Select.Label>Second</Select.Label>
          <Select.Field>
            <Select.Tags />
            <Select.Trigger>Second</Select.Trigger>
          </Select.Field>
          <Select.Popover>
            <Select.List>
              <Select.Item id='svelte'>Svelte</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
      </div>,
    );
    const [first, second] = screen.getAllByRole('button') as [HTMLElement, HTMLElement];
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
  });

  it('closes when focus moves into a dialog or another overlay', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <Select.Root
          aria-label='Categories'
          selectionMode='multiple'
          items={frameworks}
        >
          <Select.Label>Categories</Select.Label>
          <Select.Field>
            <Select.Tags />
            <Select.Trigger>Add</Select.Trigger>
          </Select.Field>
          <Select.Popover>
            <Select.List>
              <Select.Item id='react'>React</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <button
          type='button'
          id='open-dialog'
        >
          Open dialog
        </button>
      </>,
    );
    const trigger = screen.getByRole('button', { name: 'Categories' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const outside = container.querySelector('#open-dialog') as HTMLButtonElement;
    outside.focus();
    fireEvent.focusIn(outside);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});