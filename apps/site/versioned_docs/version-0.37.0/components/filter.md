---
title: Filter
---

# Filter

A type-driven filter builder that emits structured rules and does not evaluate data. The field's type picks
the operator list and the value editor, while the consumer places the parts where the screen needs them.

<Canvas name="Playground" family="filter" />

## Parts

| Part                  | Job                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `Filter.Root`         | fields schema, controlled or uncontrolled `{ combinator, rules }`, labels, size, disabled    |
| `Filter.Group`        | the rules container; shows the AND/OR combinator only when more than one rule is present     |
| `Filter.Rule`         | one rule row (or one row per rule when no `index` is given), providing the rule context      |
| `Filter.Field`        | searchable field picker; changing it resets the operator and value to the new type's defaults |
| `Filter.Operator`     | the field's operator select, from `FILTER_OPERATORS` or `field.operators`                    |
| `Filter.Value`        | the value editor chosen by field type and operator (including range editors)                 |
| `Filter.Combinator`   | the AND / OR control over `value.combinator`                                                  |
| `Filter.AddRule`      | appends a rule inline; placed in a group it builds a second rule, which reveals AND/OR        |
| `Filter.RemoveRule`   | removes the current rule                                                                     |
| `Filter.Bar`          | the Notion pattern: active filter pills, optional combinator with 2+ rules, and `Builder`     |
| `Filter.Pills`        | the active rules as removable, clickable pills                                               |
| `Filter.Pill`         | one active pill; click opens its popover editor, its X removes the rule                       |
| `Filter.Builder`      | the `+ Filter` button; opens a single-rule builder and commits on the first change            |

## Fields and type tables

`fields` is a schema of `{ id, label, type, options?, operators? }`. The supported types are `string`,
`number`, `date`, `select`, `multiselect`, `status`, `checkbox` and `person` (`FILTER_FIELD_TYPES`).

`FILTER_OPERATORS` is the type → operator table; `field.operators` replaces it for one field.
`FILTER_VALUE_EDITORS` is the type → value editor mapping, and `filterEditorFor(field, operator)` resolves
the range editors (`number_range`, `date_range`) and `none` for `is_empty` / `is_not_empty`.

| Field type    | Value editor                                                             |
| ------------- | ------------------------------------------------------------------------ |
| `string`      | `TextField`                                                              |
| `number`      | `NumberField` (`between` renders From and To number fields)               |
| `date`        | `DatePicker` (`between` renders `DateRangePicker`)                       |
| `select`      | `Select`                                                                 |
| `status`      | `Select`                                                                 |
| `multiselect` | `SelectPanel` in multiple mode                                           |
| `person`      | `SelectPanel` in single mode with search                                 |
| `checkbox`    | `Checkbox`                                                               |

Changing the field resets the operator to the new type's first operator and resets the value to that type's
default. Changing the operator keeps a compatible value and resets an incompatible one — switching to
`between` starts a range, switching to `is_empty` clears the value.

## Value

Controlled `value` is `{ combinator: 'and' | 'or', rules: [{ field, operator, value }] }`; `onChange` emits
the next value. Values are plain data: strings, numbers, booleans, option id arrays, ISO `YYYY-MM-DD` date
strings and `{ from, to }` ranges. The family never evaluates data and never invents an `id`; a consumer's
`rule.id` is preserved through edits.

<Canvas name="Compound" family="filter" />

## Bar, pills and builder

`Filter.Bar` composes the Notion pattern from the same primitives. Active rules render as pills. Clicking a
pill opens a popover editing `[field][operator][value]` live; the pill summary updates as you edit. Each pill's
remove button takes the rule out without opening the editor. Escape closes the pill popover and returns focus
to the pill.

`+ Filter` (`Filter.Builder`) opens a single-rule builder popover. The first change commits the new rule once;
later edits in that open popover update the same rule rather than appending another. No rule is added if the
popover is closed untouched. With one rule the bar is clean — no AND/OR control; adding a second rule reveals
it.

<Canvas name="Builder" family="filter" />

## Inline builder

The parts also build an inline editor without the bar. Put `Filter.Rule` inside `Filter.Group`, order
`Field`, `Operator`, `Value` and `RemoveRule` as the screen needs, and add `Filter.AddRule` for another row.
A part reads the rule context, so a slot can be replaced with any custom control or moved elsewhere in the
row.

```tsx
<Filter.Root
  fields={fields}
  value={value}
  onChange={setValue}
>
  <Filter.Group>
    <Filter.Rule>
      <Filter.Field />
      <Filter.Operator />
      <Filter.Value />
      <Filter.RemoveRule />
    </Filter.Rule>
    <Filter.AddRule />
  </Filter.Group>
</Filter.Root>
```

## Labels

Every visible or spoken string takes an optional key in `labels` (`field`, `operator`, `value`, `add`,
`addRule`, `remove`, `removeRule`, `edit`, `active`, `combinator`, `and`, `or`, `builder`, `checked`,
`unchecked`, `rangeFrom`, `rangeTo`, `placeholder`, `valuePlaceholder`, `search`, `emptyOptions`, `openCalendar`). English is
the default; a product passes its own words.

## Style

The family reuses the field contract: control heights, `--rdk-color-bg-field`, border and focus tokens, and
the existing inputs' own focus ring and invalid state. `filter.css` carries layout only; there are no
`--rdk-filter-*` tokens.

## Accessibility

- Every rule's field, operator and value controls are named for their position (`Field 1`, `Operator 1`,
  `Value 1`); the visible text and values carry the meaning.
- The AND/OR control is a `radiogroup` of two radios with `aria-checked`.
- Pills form a labelled `list` of `listitem`s; the pill trigger names the rule and says it edits it, and the
  remove button names the rule it removes.
- Popovers are non-modal, dismiss on Escape and outside interaction, and return focus to the trigger.

## Related

Components/SelectPanel · Components/Select · Components/ComboBox · Components/DatePicker · Components/Popover
