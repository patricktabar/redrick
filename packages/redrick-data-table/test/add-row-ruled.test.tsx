import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DataTable, type DataTableAddRowProps } from '../src/index.ts';

/**
 * The ruled treatment is cascade, not markup: centring, the four-sided dashed border and the wash all
 * live in `data-table.css`. jsdom has no layout, but it does cascade, so injecting the shipped sheets
 * and reading `getComputedStyle` asserts what the browser applies. Without this, «centred, dashed on
 * all four sides» is a claim about the source text, and an edit that drops the side rules — the
 * table-footer shape this slot used to have — passes every DOM test.
 */
const ROOT = process.cwd();

const withStylesheet = () => {
  for (const file of [
    join(ROOT, '..', 'redrick-tokens', 'dist', 'tokens.css'),
    join(ROOT, 'src', 'data-table.css'),
  ]) {
    const style = document.createElement('style');
    style.dataset.rdkAddRowTest = 'true';
    style.textContent = readFileSync(file, 'utf8');
    document.head.append(style);
  }
};

afterEach(() => {
  document.querySelectorAll('style[data-rdk-add-row-test]').forEach((node) => node.remove());
});

/** A token resolved on the root, converted to the `rgb()` shape `getComputedStyle` reports. */
const token = (name: string): string => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (!hex) throw new Error(`${name} did not resolve to a colour: ${value || '(empty)'}`);
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(hex[1]!.slice(at, at + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
};

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [{ id: 'a', name: 'Apollo' }];
const columns = [{ accessorKey: 'name' as const, header: 'Name' }];

const addRow: DataTableAddRowProps = {
  label: 'New deployment',
  renderEditor: () => <input aria-label='Name' />,
  onConfirm: () => {},
};

const renderTable = () =>
  render(
    <DataTable
      label='Deployments'
      data={rows}
      columns={columns}
      rowHeaderColumn='name'
      getRowId={(row: Row) => row.id}
      addRow={addRow}
    />,
  );

describe('DataTable addRow, ruled treatment', () => {
  it('centres the trigger, with the accent ink and a leading `+` that stays out of the name', () => {
    withStylesheet();
    renderTable();

    // The accessible name is still the caller's label: `getByRole` matches it exactly.
    const trigger = screen.getByRole('button', { name: 'New deployment' });

    expect(getComputedStyle(trigger).textAlign).toBe('center');
    expect(getComputedStyle(trigger).justifyContent).toBe('center');
    expect(trigger.textContent?.trimStart().startsWith('+')).toBe(true);
    expect(trigger.textContent?.replace('+', '').trim()).toBe('New deployment');
    expect(trigger.querySelector('.rdk-data-table__add-row-plus')).toHaveAttribute('aria-hidden', 'true');
    expect(getComputedStyle(trigger).color).toBe(token('--rdk-color-accent-11'));
  });

  it('draws the slot as a four-sided dashed box on the control radius, not a footer rule', () => {
    withStylesheet();
    renderTable();

    const slot = document.querySelector('.rdk-data-table__add-row') as HTMLElement;
    const style = getComputedStyle(slot);

    // One edge is the footer; four are the «this row is not real yet» box.
    expect(style.borderTopStyle).toBe('dashed');
    expect(style.borderRightStyle).toBe('dashed');
    expect(style.borderBottomStyle).toBe('dashed');
    expect(style.borderLeftStyle).toBe('dashed');

    // The same rule on every side, at the control radius — not the frame's bottom corners.
    expect(style.borderRightColor).toBe(style.borderTopColor);
    expect(style.borderBottomColor).toBe(style.borderTopColor);
    expect(style.borderLeftColor).toBe(style.borderTopColor);
    expect(style.borderTopColor).toBe(token('--rdk-color-accent-8'));

    // The control radius on all four corners — the frame's surface radius is the larger step, and
    // the slot used to borrow it on two corners only.
    const corners = [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ];
    expect(new Set(corners).size).toBe(1);
    expect(corners[0]).not.toBe('0px');
    const frame = document.querySelector('.rdk-data-table') as HTMLElement;
    expect(corners[0]).not.toBe(getComputedStyle(frame).borderTopLeftRadius);
  });

  it('washes the slot with the accent and not the canvas', () => {
    withStylesheet();
    renderTable();

    const slot = document.querySelector('.rdk-data-table__add-row') as HTMLElement;
    expect(getComputedStyle(slot).backgroundColor).toBe(token('--rdk-tone-accent-subtle'));
  });
});
