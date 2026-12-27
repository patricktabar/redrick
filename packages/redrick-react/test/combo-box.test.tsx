import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox } from '../src/components/combo-box/combo-box.tsx';

const items = ['Amsterdam', 'Berlin', 'Copenhagen'];

const renderCombo = (onSelectionChange?: (k: unknown) => void) =>
  render(
    <ComboBox.Root onSelectionChange={onSelectionChange}>
      <ComboBox.Label>City</ComboBox.Label>
      <ComboBox.Group>
        <ComboBox.Input placeholder='Start typing' />
        <ComboBox.Toggle />
      </ComboBox.Group>
      <ComboBox.Popover>
        <ComboBox.List>
          {items.map((city) => (
            <ComboBox.Item
              key={city}
              id={city}
            >
              {city}
            </ComboBox.Item>
          ))}
        </ComboBox.List>
      </ComboBox.Popover>
    </ComboBox.Root>,
  );

describe('ComboBox', () => {
  it('renders a combobox named by its label', () => {
    renderCombo();
    expect(screen.getByRole('combobox')).toHaveAccessibleName('City');
  });

  it('filters options as the user types', async () => {
    renderCombo();
    await userEvent.type(screen.getByRole('combobox'), 'ber');
    const options = await screen.findAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Berlin');
  });

  it('selects an option on click', async () => {
    const onSelectionChange = vi.fn();
    renderCombo(onSelectionChange);
    // Clicking the field alone does not open the list; typing does (RAC menusOpen on input).
    await userEvent.type(screen.getByRole('combobox'), 'Ams');
    await userEvent.click(await screen.findByRole('option', { name: 'Amsterdam' }));
    expect(onSelectionChange).toHaveBeenCalledWith('Amsterdam');
    expect(screen.getByRole('combobox')).toHaveValue('Amsterdam');
  });

  it('fills the input with the plain textValue of a rich option', async () => {
    render(
      <ComboBox.Root>
        <ComboBox.Label>Assignee</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            <ComboBox.Item
              id='anna'
              textValue='Anna Rossi'
            >
              <div>
                <span>Anna Rossi</span>
                <span>Product designer · Milan</span>
              </div>
            </ComboBox.Item>
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>,
    );
    const input = screen.getByRole('combobox') as HTMLInputElement;
    await userEvent.type(input, 'Anna');
    await userEvent.click(await screen.findByRole('option', { name: /Anna Rossi/ }));
    expect(input).toHaveValue('Anna Rossi');
    expect(input.value).not.toContain('Product designer');
  });
});
