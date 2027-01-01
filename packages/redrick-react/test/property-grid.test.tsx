import { parseDate } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { PropertyGrid, type PropertyGridOption } from '../src/components/property-grid/index.ts';

const options: PropertyGridOption[] = [
  { id: 'open', label: 'Open', tone: 'info', group: 'Status' },
  { id: 'blocked', label: 'Blocked', tone: 'danger', group: 'Status' },
  { id: 'done', label: 'Done', tone: 'success', group: 'Status' },
];

describe('PropertyGrid', () => {
  it('renders description-list rows, names every row and states absent values', () => {
    const { container } = render(
      <PropertyGrid label='Properties'>
        <PropertyGrid.Row label='Owner' value='Ada Lovelace' />
        <PropertyGrid.Row
          label='Status'
          editor='select'
          value='open'
          options={options}
        />
        <PropertyGrid.Row
          label='Approver'
          value={null}
          readOnly
        />
      </PropertyGrid>,
    );

    expect(container.querySelectorAll('dt')).toHaveLength(3);
    expect(container.querySelectorAll('dd')).toHaveLength(3);
    expect(screen.getByRole('group', { name: 'Owner' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Status' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Approver' })).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    // Read-only: no button to open an editor.
    expect(screen.queryByRole('button', { name: /Approver/ })).toBeNull();
  });

  it('paints a selected option with a tone as a coloured badge', () => {
    const { container } = render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Status'
          editor='select'
          value='blocked'
          options={options}
        />
      </PropertyGrid>,
    );
    const badge = container.querySelector('[data-rdk-part="badge"]') as HTMLElement;
    expect(badge).toHaveTextContent('Blocked');
    expect(badge).toHaveAttribute('data-tone', 'danger');
  });

  it('edits text in place: commits on Enter, reverts on Escape, returns focus to the value', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const onCancel = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Owner'
          defaultValue='Ada Lovelace'
          onCommit={onCommit}
          onCancel={onCancel}
        />
      </PropertyGrid>,
    );

    const value = screen.getByRole('button', { name: 'Owner: Ada Lovelace' });
    await user.click(value);
    const input = screen.getByRole('textbox', { name: 'Owner: Ada Lovelace' });
    expect(input).toHaveValue('Ada Lovelace');
    expect(input).toHaveFocus();

    await user.clear(input);
    await user.type(input, 'Grace Hopper{Enter}');
    expect(onCommit).toHaveBeenCalledWith('Grace Hopper');
    const updated = screen.getByRole('button', { name: 'Owner: Grace Hopper' });
    expect(updated).toHaveTextContent('Grace Hopper');
    expect(updated).toHaveFocus();

    await user.click(updated);
    await user.type(screen.getByRole('textbox', { name: 'Owner: Grace Hopper' }), '!{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(onCommit).toHaveBeenCalledTimes(1);
    const reverted = screen.getByRole('button', { name: 'Owner: Grace Hopper' });
    expect(reverted).toHaveTextContent('Grace Hopper');
    expect(reverted).toHaveFocus();
  });

  it('commits text on blur and returns focus to the value', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Owner'
          defaultValue='Ada Lovelace'
          onCommit={onCommit}
        />
      </PropertyGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Owner: Ada Lovelace' }));
    await user.type(screen.getByRole('textbox', { name: 'Owner: Ada Lovelace' }), '!');
    await user.tab();
    expect(onCommit).toHaveBeenCalledWith('Ada Lovelace!');
    expect(screen.getByRole('button', { name: 'Owner: Ada Lovelace!' })).toHaveFocus();
  });

  it('edits a single select in place and commits the choice', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Status'
          editor='select'
          defaultValue='open'
          options={options}
          onCommit={onCommit}
        />
      </PropertyGrid>,
    );

    await user.click(screen.getByRole('button', { name: 'Status: Open' }));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: /Blocked/ }));

    expect(onCommit).toHaveBeenCalledWith('blocked');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    const value = screen.getByRole('button', { name: 'Status: Blocked' });
    expect(value).toHaveFocus();
    expect(value.querySelector('[data-rdk-part="badge"]')).toHaveAttribute('data-tone', 'danger');
  });

  it('reverts a select on Escape and returns focus to the value', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const onCancel = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Status'
          editor='select'
          defaultValue='open'
          options={options}
          onCommit={onCommit}
          onCancel={onCancel}
        />
      </PropertyGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Status: Open' }));
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Status: Open' })).toHaveFocus();
  });

  it('edits a multi-select in place, shows pills and commits on Enter', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Labels'
          editor='multi-select'
          defaultValue={['open']}
          options={options}
          onCommit={onCommit}
        />
      </PropertyGrid>,
    );

    await user.click(screen.getByRole('button', { name: 'Labels: Open' }));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: /Blocked/ }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Enter}');

    expect(onCommit).toHaveBeenCalledTimes(1);
    const committed = onCommit.mock.calls[0]?.[0] as string[];
    expect([...committed].sort()).toEqual(['blocked', 'open']);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    const value = screen.getByRole('button', { name: 'Labels: Open, Blocked' });
    expect(value).toHaveFocus();
    expect(value.querySelectorAll('[data-rdk-part="badge"]')).toHaveLength(2);
  });

  it('reverts a multi-select on Escape', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const onCancel = vi.fn();
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Labels'
          editor='multi-select'
          defaultValue={['open']}
          options={options}
          onCommit={onCommit}
          onCancel={onCancel}
        />
      </PropertyGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Labels: Open' }));
    await screen.findByRole('listbox');
    await user.click(screen.getByRole('option', { name: /Blocked/ }));
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Labels: Open' })).toHaveFocus();
  });

  it('edits a date in place, opens the calendar and commits on Enter', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const onCancel = vi.fn();
    const date = parseDate('2026-05-12');
    render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Due'
          editor='date'
          defaultValue={date}
          onCommit={onCommit}
          onCancel={onCancel}
        />
      </PropertyGrid>,
    );

    const value = screen.getByRole('button', { name: 'Due: 2026-05-12' });
    await user.click(value);
    expect(document.querySelectorAll('.rdk-date__segment').length).toBeGreaterThanOrEqual(3);
    await user.click(screen.getByRole('button', { name: /Open calendar/ }));
    expect(await screen.findByRole('grid')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Due: 2026-05-12' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Due: 2026-05-12' }));
    await user.keyboard('{Enter}');
    expect(onCommit).toHaveBeenCalledWith(date);
    expect(screen.getByRole('button', { name: 'Due: 2026-05-12' })).toHaveFocus();
  });

  it('keeps the display in the same cell while an editor overlays it (zero layout shift)', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PropertyGrid>
        <PropertyGrid.Row
          label='Status'
          editor='select'
          value='open'
          options={options}
        />
      </PropertyGrid>,
    );
    const row = container.querySelector('[data-rdk-part="property-grid__row"]') as HTMLElement;
    const cell = container.querySelector('[data-rdk-part="property-grid__value"]') as HTMLElement;
    const display = cell.querySelector('[data-rdk-part="property-grid__display"]') as HTMLElement;
    const trigger = display.querySelector('button') as HTMLButtonElement;

    await user.click(trigger);
    expect(row).toHaveAttribute('data-editing');
    // The display node stays mounted in the same cell: its box still holds the row open.
    expect(cell.querySelector('[data-rdk-part="property-grid__display"]')).toBe(display);
    expect(display).toHaveAttribute('aria-hidden', 'true');
    expect(trigger).toHaveAttribute('tabindex', '-1');
    const editor = cell.querySelector('[data-rdk-part="property-grid__editor"]') as HTMLElement;
    expect(editor).toBeInTheDocument();
    expect(editor.parentElement).toBe(cell);

    const css = readFileSync(join(process.cwd(), 'src/components/property-grid/property-grid.css'), 'utf8');
    expect(css).toMatch(/\.rdk-property-grid__value\s*\{[^}]*grid-template-areas:\s*'cell'/s);
    expect(css).toMatch(/\.rdk-property-grid__display,\s*\.rdk-property-grid__editor\s*\{[^}]*grid-area:\s*cell/s);
    expect(css).toMatch(/\[data-editing\]\s+\.rdk-property-grid__display\s*\{[^}]*visibility:\s*hidden/s);
    expect(css).toMatch(/min-block-size:\s*var\(--rdk-property-grid-control-height\)/);
  });

  it('inherits read-only and disabled from the grid', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <PropertyGrid readOnly>
        <PropertyGrid.Row label='Owner' value='Ada Lovelace' />
      </PropertyGrid>,
    );
    expect(screen.queryByRole('button', { name: /Owner/ })).toBeNull();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();

    rerender(
      <PropertyGrid isDisabled>
        <PropertyGrid.Row label='Owner' value='Ada Lovelace' />
      </PropertyGrid>,
    );
    const disabled = screen.getByRole('button', { name: 'Owner: Ada Lovelace' });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
