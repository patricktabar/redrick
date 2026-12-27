import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from '../src/components/select/select.tsx';

const renderSelect = (onChange?: (k: unknown) => void) =>
  render(
    <Select.Root
      aria-label='Plan'
      onChange={onChange}
    >
      <Select.Label>Plan</Select.Label>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Popover>
        <Select.List>
          <Select.Item id='solo'>Solo</Select.Item>
          <Select.Item id='team'>Team</Select.Item>
          <Select.Item id='enterprise'>Enterprise</Select.Item>
        </Select.List>
      </Select.Popover>
    </Select.Root>,
  );

describe('Select', () => {
  it('renders a labelled select trigger', () => {
    renderSelect();
    const trigger = screen.getByRole('button', { name: /Plan/ });
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('opens the listbox and lists every option', async () => {
    renderSelect();
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    const list = await screen.findByRole('listbox');
    expect(list).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('selects an option and reports the key', async () => {
    const onChange = vi.fn();
    renderSelect(onChange);
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    await userEvent.click(await screen.findByRole('option', { name: 'Team' }));
    expect(onChange).toHaveBeenCalledWith('team');
    expect(screen.getByRole('button', { name: /Team/ })).toBeInTheDocument();
  });

  it('shows the selected value in the trigger', async () => {
    renderSelect();
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    await userEvent.click(await screen.findByRole('option', { name: 'Enterprise' }));
    expect(screen.getByRole('button', { name: /Enterprise/ })).toBeInTheDocument();
  });
});

describe('the option trailing edge', () => {
  const options = (
    <Select.Root
      aria-label='Categoria'
      selectionMode='multiple'
    >
      <Select.Trigger>Categoria</Select.Trigger>
      <Select.Popover>
        <Select.List>
          <Select.Item id='a'>
            Cantiere
            <Select.ItemDetail>17</Select.ItemDetail>
          </Select.Item>
          <Select.Item id='b'>Fornitori</Select.Item>
        </Select.List>
      </Select.Popover>
    </Select.Root>
  );

  it('renders the detail before the tick, in one trailing slot', async () => {
    render(options);
    await userEvent.click(screen.getByRole('button'));
    // The list is portalled to the body, so the render root does not contain it.
    const item = document.body.querySelector('.rdk-select__item');
    const parts = [...(item?.querySelectorAll('[data-rdk-part]') ?? [])].map((node) =>
      node.getAttribute('data-rdk-part'),
    );
    // Document order is the contract: the detail from the consumer's markup, then the tick from the family.
    expect(parts).toContain('select__item-detail');
    expect(parts.indexOf('select__item-detail')).toBeLessThan(parts.indexOf('select__item-tick'));
    // And the tick is a sibling of the content slot, not inside it, so it cannot be painted over.
    expect(item?.lastElementChild?.getAttribute('data-rdk-part')).toBe('select__item-tick');
  });

  it('renders the tick in a single-select list too, hidden by the stylesheet rather than absent', async () => {
    // A consumer's markup must not change shape when a filter grows from single to multiple, so the slot exists either way.
    render(
      <Select.Root aria-label='Piano'>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='solo'>Solo</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(document.body.querySelector('.rdk-select__item-tick')).toBeTruthy();
    expect(document.body.querySelector('.rdk-select__list--multiple')).toBeNull();
  });
});

describe('rich option content', () => {
  it('uses textValue so the trigger shows the plain name, not the concatenated children', async () => {
    render(
      <Select.Root aria-label='Assignee'>
        <Select.Label>Assignee</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item
              id='anna'
              textValue='Anna Rossi'
            >
              <div>
                <span>Anna Rossi</span>
                <span>Product designer · Milan</span>
              </div>
            </Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Assignee/ }));
    await userEvent.click(await screen.findByRole('option', { name: /Anna Rossi/ }));
    const trigger = screen.getByRole('button', { name: /Anna Rossi/ });
    expect(trigger).toHaveTextContent('Anna Rossi');
    expect(trigger).not.toHaveTextContent('Product designer');
  });
});
