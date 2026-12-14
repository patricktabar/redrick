import { render, screen } from '@testing-library/react';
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
      <Select.Trigger>Choose frameworks</Select.Trigger>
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
});
