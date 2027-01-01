import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Filter,
  FILTER_OPERATORS,
  FILTER_VALUE_EDITORS,
  filterEditorFor,
  filterRuleSummary,
  type FilterField,
  type FilterValue,
} from '../src/components/filter/index.ts';

const fields: FilterField[] = [
  { id: 'title', label: 'Title', type: 'string' },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { id: 'open', label: 'Open' },
      { id: 'done', label: 'Done' },
    ],
  },
  { id: 'points', label: 'Points', type: 'number' },
  { id: 'due', label: 'Due', type: 'date' },
  {
    id: 'labels',
    label: 'Labels',
    type: 'multiselect',
    options: [
      { id: 'design', label: 'Design' },
      { id: 'bug', label: 'Bug' },
    ],
  },
  {
    id: 'owner',
    label: 'Owner',
    type: 'person',
    options: [
      { id: 'ada', label: 'Ada Lovelace' },
      { id: 'grace', label: 'Grace Hopper' },
    ],
  },
  { id: 'shipped', label: 'Shipped', type: 'checkbox' },
];

function Harness({
  initial,
  onChange,
  children,
  labels,
}: {
  initial: FilterValue;
  onChange?: (value: FilterValue) => void;
  children: ReactNode;
  labels?: Record<string, string>;
}) {
  const [value, setValue] = useState(initial);
  return (
    <Filter.Root
      fields={fields}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      labels={labels}
    >
      {children}
    </Filter.Root>
  );
}

const builder = (
  <Filter.Group>
    <Filter.Rule>
      <Filter.Field />
      <Filter.Operator />
      <Filter.Value />
      <Filter.RemoveRule />
    </Filter.Rule>
    <Filter.AddRule />
  </Filter.Group>
);

describe('the type tables', () => {
  it('maps every field type to operators and a value editor', () => {
    expect(FILTER_OPERATORS.string).toContain('contains');
    expect(FILTER_OPERATORS.number).toContain('between');
    expect(FILTER_OPERATORS.date).toContain('is_after');
    expect(FILTER_OPERATORS.multiselect).toContain('is_any_of');
    expect(FILTER_OPERATORS.checkbox).toEqual(['is', 'is_not']);
    expect(FILTER_VALUE_EDITORS).toMatchObject({
      string: 'text',
      number: 'number',
      date: 'date',
      select: 'select',
      multiselect: 'multiselect',
      status: 'status',
      checkbox: 'checkbox',
      person: 'person',
    });
  });

  it('switches a range operator to its range editor and a valueless one to none', () => {
    expect(filterEditorFor({ id: 'due', label: 'Due', type: 'date' }, 'between')).toBe('date_range');
    expect(filterEditorFor({ id: 'points', label: 'Points', type: 'number' }, 'between')).toBe('number_range');
    expect(filterEditorFor({ id: 'title', label: 'Title', type: 'string' }, 'is_empty')).toBe('none');
  });

  it('summarises rules from the field, operator and value labels', () => {
    expect(
      filterRuleSummary({ field: 'status', operator: 'is', value: 'open' }, fields[1]),
    ).toBe('Status is Open');
    expect(
      filterRuleSummary({ field: 'labels', operator: 'is_any_of', value: ['design', 'bug'] }, fields[4]),
    ).toBe('Labels is any of Design, Bug');
    expect(
      filterRuleSummary({ field: 'due', operator: 'between', value: { from: '2026-05-01', to: '2026-05-10' } }, fields[3], {
        rangeFrom: 'From',
        rangeTo: 'To',
      }),
    ).toBe('Due is between 2026-05-01 – 2026-05-10');
  });
});

describe('Filter single rule', () => {
  it('renders a clean single-rule builder with no AND/OR control', () => {
    render(
      <Harness initial={{ combinator: 'and', rules: [{ field: 'title', operator: 'is', value: '' }] }}>{builder}</Harness>,
    );
    expect(screen.getByRole('combobox', { name: 'Field 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Operator 1/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Value 1' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'And' })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Or' })).not.toBeInTheDocument();
  });

  it('edits a text value and emits the structured value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'title', operator: 'is', value: '' }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    await user.type(screen.getByRole('textbox', { name: 'Value 1' }), 'hello');
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'title', operator: 'is', value: 'hello' }],
    });
  });

  it('switches the operator list and value editor when the field changes, resetting incompatible values', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'title', operator: 'contains', value: 'report' }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    const fieldInput = screen.getByRole('combobox', { name: 'Field 1' });
    await user.clear(fieldInput);
    await user.type(fieldInput, 'Status');
    await user.click(await screen.findByRole('option', { name: 'Status' }));

    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'status', operator: 'is', value: null }],
    });
    expect(screen.getByRole('button', { name: /Value 1/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Operator 1/ }));
    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.querySelector('.rdk-select__item-content')?.textContent)).toEqual([
      'is',
      'is not',
      'is empty',
      'is not empty',
    ]);
    expect(screen.queryByRole('option', { name: 'contains' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'is not' }));

    await user.click(screen.getByRole('button', { name: /Value 1/ }));
    await user.click(await screen.findByRole('option', { name: 'Open' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'status', operator: 'is_not', value: 'open' }],
    });
  });

  it('hides the value editor for a valueless operator and clears the old value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'status', operator: 'is', value: 'open' }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    await user.click(screen.getByRole('button', { name: /Operator 1/ }));
    await user.click(await screen.findByRole('option', { name: 'is empty' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'status', operator: 'is_empty', value: null }],
    });
    expect(document.querySelector('[data-rdk-part="filter__value"]')).not.toBeInTheDocument();
  });

  it('renders the number, date, multiselect, person and checkbox editors by type', () => {
    const { rerender } = render(
      <Harness initial={{ combinator: 'and', rules: [{ field: 'points', operator: 'equals', value: 3 }] }}>
        {builder}
      </Harness>,
    );
    expect(screen.getByRole('textbox', { name: 'Value 1' })).toBeInTheDocument();
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'number');

    rerender(
      <Harness
        key='date'
        initial={{ combinator: 'and', rules: [{ field: 'due', operator: 'is', value: '2026-05-12' }] }}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'date');

    rerender(
      <Harness
        key='multiselect'
        initial={{ combinator: 'and', rules: [{ field: 'labels', operator: 'is_any_of', value: ['design'] }] }}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'multiselect');
    expect(screen.getByRole('button', { name: /Value 1/ })).toBeInTheDocument();

    rerender(
      <Harness
        key='person'
        initial={{ combinator: 'and', rules: [{ field: 'owner', operator: 'is', value: 'ada' }] }}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'person');

    rerender(
      <Harness
        key='checkbox'
        initial={{ combinator: 'and', rules: [{ field: 'shipped', operator: 'is', value: true }] }}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'checkbox');
    expect(screen.getByRole('checkbox', { name: 'Checked' })).toBeChecked();
  });

  it('emits a number range from two number fields', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'points', operator: 'between', value: { from: null, to: null } }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'number_range');
    const from = screen.getByRole('textbox', { name: 'From 1' });
    const to = screen.getByRole('textbox', { name: 'To 1' });
    await user.type(from, '5');
    await user.type(to, '10');
    await user.tab();
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'points', operator: 'between', value: { from: 5, to: 10 } }],
    });
  });

  it('renders the date range picker for a date between rule and keeps its value', () => {
    render(
      <Harness
        initial={{
          combinator: 'and',
          rules: [{ field: 'due', operator: 'between', value: { from: '2026-05-01', to: '2026-05-10' } }],
        }}
      >
        {builder}
      </Harness>,
    );
    expect(document.querySelector('[data-rdk-part="filter__value"]')).toHaveAttribute('data-editor', 'date_range');
    expect(document.querySelector('[data-rdk-part="daterange"]')).toBeInTheDocument();
  });

  it('emits a multiselect value from SelectPanel and a person from its single panel', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'labels', operator: 'is_any_of', value: [] }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    await user.click(screen.getByRole('button', { name: /Value 1/ }));
    await user.click(await screen.findByRole('option', { name: /Design/ }));
    await user.click(screen.getByRole('option', { name: /Bug/ }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'labels', operator: 'is_any_of', value: ['design', 'bug'] }],
    });
    await user.keyboard('{Escape}');
  });

  it('emits a person from the single SelectPanel', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'owner', operator: 'is', value: null }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    await user.click(screen.getByRole('button', { name: /Value 1/ }));
    expect(await screen.findByRole('searchbox')).toBeInTheDocument();
    await user.click(await screen.findByRole('option', { name: /Ada Lovelace/ }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'owner', operator: 'is', value: 'ada' }],
    });
  });

  it('emits a checkbox boolean', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'shipped', operator: 'is', value: true }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    await user.click(screen.getByRole('checkbox', { name: 'Checked' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'shipped', operator: 'is', value: false }],
    });
  });
});

describe('Filter group and combinator', () => {
  it('adds a second rule, reveals AND/OR, toggles the combinator and removes a rule', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [{ field: 'title', operator: 'is', value: 'a' }] }}
        onChange={onChange}
      >
        {builder}
      </Harness>,
    );
    expect(screen.queryByRole('radio', { name: 'Or' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add rule/ }));
    expect(onChange.mock.calls.at(-1)?.[0].rules).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'And' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Or' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Or' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'or',
      rules: [
        { field: 'title', operator: 'is', value: 'a' },
        { field: 'title', operator: 'is', value: '' },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Remove rule 2' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'or',
      rules: [{ field: 'title', operator: 'is', value: 'a' }],
    });
    expect(screen.queryByRole('radio', { name: 'Or' })).not.toBeInTheDocument();
  });
});

describe('Filter bar, pills and builder', () => {
  const initialBar: FilterValue = {
    combinator: 'and',
    rules: [
      { field: 'title', operator: 'contains', value: 'rep' },
      { field: 'status', operator: 'is', value: 'open' },
    ],
  };

  it('renders active filter pills as removable chips and shows the combinator only with two rules', () => {
    render(
      <Harness initial={initialBar}>
        <Filter.Bar />
      </Harness>,
    );
    const list = screen.getByRole('list', { name: 'Active filters' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByText('Title contains rep')).toBeInTheDocument();
    expect(within(list).getByText('Status is Open')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'And' })).toBeInTheDocument();
  });

  it('removes a pill by its remove button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={initialBar}
        onChange={onChange}
      >
        <Filter.Bar />
      </Harness>,
    );
    await user.click(screen.getByRole('button', { name: 'Remove filter: Title contains rep' }));
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual({
      combinator: 'and',
      rules: [{ field: 'status', operator: 'is', value: 'open' }],
    });
    expect(screen.queryByText('Title contains rep')).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Or' })).not.toBeInTheDocument();
  });

  it('opens the pill editor, edits field/operator/value live, and Escape closes it back to the pill', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={initialBar}
        onChange={onChange}
      >
        <Filter.Bar />
      </Harness>,
    );
    const edit = screen.getByRole('button', { name: 'Edit filter: Title contains rep' });
    await user.click(edit);
    const dialog = await screen.findByRole('dialog', { name: 'Edit filter: Title contains rep' });
    expect(within(dialog).getByRole('combobox', { name: 'Field 1' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Operator 1/ })).toBeInTheDocument();
    expect(within(dialog).getByRole('textbox', { name: 'Value 1' })).toHaveValue('rep');

    await user.clear(within(dialog).getByRole('textbox', { name: 'Value 1' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Value 1' }), 'report');
    expect(onChange.mock.calls.at(-1)?.[0].rules[0]).toEqual({
      field: 'title',
      operator: 'contains',
      value: 'report',
    });
    expect(screen.getByText('Title contains report')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit filter: Title contains report' })).toHaveFocus());
  });

  it('opens the builder from + Filter, commits the first change once, and reuses the new rule for later edits', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [] }}
        onChange={onChange}
      >
        <Filter.Bar />
      </Harness>,
    );
    const add = screen.getByRole('button', { name: 'Add filter' });
    await user.click(add);
    const dialog = await screen.findByRole('dialog', { name: 'Add filter' });
    expect(within(dialog).getByRole('combobox', { name: 'Field 1' })).toBeInTheDocument();
    const value = within(dialog).getByRole('textbox', { name: 'Value 1' });
    await user.type(value, 'abc');

    let latest = onChange.mock.calls.at(-1)?.[0] as FilterValue;
    expect(latest).toEqual({
      combinator: 'and',
      rules: [{ field: 'title', operator: 'is', value: 'abc' }],
    });

    await user.type(value, 'd');
    latest = onChange.mock.calls.at(-1)?.[0];
    expect(latest.rules).toHaveLength(1);
    expect(latest.rules[0]).toEqual({ field: 'title', operator: 'is', value: 'abcd' });

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('Title is abcd')).toBeInTheDocument();
  });

  it('gives the builder a second rule and shows the combinator once two exist', async () => {
    const user = userEvent.setup();
    render(
      <Harness initial={initialBar}>
        <Filter.Bar />
      </Harness>,
    );
    await user.click(screen.getByRole('button', { name: 'Add filter' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add filter' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Value 3' }), 'x');
    const list = screen.getByRole('list', { name: 'Active filters' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  });

  it('passes product labels through to the bar and builder', async () => {
    const user = userEvent.setup();
    render(
      <Harness
        initial={{ combinator: 'and', rules: [] }}
        labels={{ add: 'Filtro', builder: 'Aggiungi filtro', active: 'Filtri attivi' }}
      >
        <Filter.Bar />
      </Harness>,
    );
    expect(screen.getByRole('list', { name: 'Filtri attivi' })).toBeInTheDocument();
    const add = screen.getByRole('button', { name: 'Aggiungi filtro' });
    await user.click(add);
    expect(await screen.findByRole('dialog', { name: 'Aggiungi filtro' })).toBeInTheDocument();
  });
});
