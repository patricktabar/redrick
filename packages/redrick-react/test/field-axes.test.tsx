import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeEditor } from '../src/components/code-editor/code-editor.tsx';
import { ColorPicker } from '../src/components/color-picker/color-picker.tsx';
import { ComboBox } from '../src/components/combo-box/combo-box.tsx';
import { DateField } from '../src/components/date-field/date-field.tsx';
import { DatePicker } from '../src/components/date-picker/date-picker.tsx';
import { DateRangePicker } from '../src/components/date-range-picker/date-range-picker.tsx';
import { NumberField } from '../src/components/number-field/number-field.tsx';
import { PinInput } from '../src/components/pin-input/pin-input.tsx';
import { PromptInput } from '../src/components/prompt-input/prompt-input.tsx';
import { SearchField } from '../src/components/search-field/search-field.tsx';
import { Select } from '../src/components/select/select.tsx';
import { SelectPanel } from '../src/components/select-panel/select-panel.tsx';
import { TagsInput } from '../src/components/tags-input/tags-input.tsx';
import { TextArea } from '../src/components/text-area/text-area.tsx';
import { TextField } from '../src/components/text-field/text-field.tsx';
import { TimeField } from '../src/components/time-field/time-field.tsx';
import { TokenField } from '../src/components/token-field/token-field.tsx';

const ROOT = process.cwd();
const css = (path: string) => readFileSync(join(ROOT, 'src', path), 'utf8');

describe('field sheen', () => {
  it('is on every filled field control', () => {
    const cases: [string, () => React.ReactElement, string][] = [
      [
        'TextField.Control',
        () => (
          <TextField.Root aria-label='Name'>
            <TextField.Control />
          </TextField.Root>
        ),
        '.rdk-field__control',
      ],
      [
        'TextField.Group',
        () => (
          <TextField.Root aria-label='Name'>
            <TextField.Group>
              <TextField.Addon>@</TextField.Addon>
              <TextField.Control />
            </TextField.Group>
          </TextField.Root>
        ),
        '.rdk-field__group',
      ],
      [
        'TextArea.Control',
        () => (
          <TextArea.Root aria-label='Notes'>
            <TextArea.Control />
          </TextArea.Root>
        ),
        '.rdk-field__control',
      ],
      ['SearchField group', () => <SearchField label='Search' />, '.rdk-search__group'],
      [
        'NumberField.Group',
        () => (
          <NumberField.Root aria-label='Seats'>
            <NumberField.Group>
              <NumberField.Input />
            </NumberField.Group>
          </NumberField.Root>
        ),
        '.rdk-number__group',
      ],
      [
        'DateField.Group',
        () => (
          <DateField.Root aria-label='Due date'>
            <DateField.Group>
              <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
            </DateField.Group>
          </DateField.Root>
        ),
        '.rdk-date__group',
      ],
      [
        'TimeField.Input',
        () => (
          <TimeField.Root aria-label='Start time'>
            <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
          </TimeField.Root>
        ),
        '.rdk-date__input',
      ],
      ['TagsInput frame', () => <TagsInput aria-label='Emails' />, '.rdk-tags-input__frame'],
      [
        'TokenField.Input',
        () => (
          <TokenField.Root aria-label='Tags'>
            <TokenField.Input>{() => <></>}</TokenField.Input>
          </TokenField.Root>
        ),
        '.rdk-token-field__input',
      ],
      ['PinInput slot', () => <PinInput aria-label='Code' />, '.rdk-pin__slot'],
      [
        'DatePicker.Group',
        () => (
          <DatePicker.Root aria-label='Date'>
            <DatePicker.Group>
              <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
            </DatePicker.Group>
          </DatePicker.Root>
        ),
        '.rdk-date__group',
      ],
      [
        'DateRangePicker.Group',
        () => (
          <DateRangePicker.Root aria-label='Range'>
            <DateRangePicker.Group>
              <DateRangePicker.StartInput>
                {(segment) => <DateRangePicker.Segment segment={segment} />}
              </DateRangePicker.StartInput>
            </DateRangePicker.Group>
          </DateRangePicker.Root>
        ),
        '.rdk-date__group',
      ],
      [
        'ColorPicker.Trigger',
        () => (
          <ColorPicker.Root aria-label='Colour'>
            <ColorPicker.Trigger>
              <ColorPicker.Swatch />
            </ColorPicker.Trigger>
          </ColorPicker.Root>
        ),
        '.rdk-color__trigger',
      ],
      [
        'PromptInput field',
        () => (
          <PromptInput
            label='Message'
            onSubmit={() => {}}
          />
        ),
        '.rdk-prompt__field',
      ],
      [
        'CodeEditor',
        () => (
          <CodeEditor
            label='Code'
            defaultValue='{}'
          />
        ),
        '.rdk-code-editor',
      ],
      [
        'Select.Trigger',
        () => (
          <Select.Root aria-label='Plan'>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Popover>
              <Select.List>
                <Select.Item id='solo'>Solo</Select.Item>
              </Select.List>
            </Select.Popover>
          </Select.Root>
        ),
        '.rdk-select__trigger',
      ],
      [
        'ComboBox.Group',
        () => (
          <ComboBox.Root aria-label='City'>
            <ComboBox.Group>
              <ComboBox.Input />
              <ComboBox.Toggle />
            </ComboBox.Group>
            <ComboBox.Popover>
              <ComboBox.List>
                <ComboBox.Item id='berlin'>Berlin</ComboBox.Item>
              </ComboBox.List>
            </ComboBox.Popover>
          </ComboBox.Root>
        ),
        '.rdk-combobox__group',
      ],
      [
        'SelectPanel.Trigger',
        () => (
          <SelectPanel.Root items={[{ id: 'a', label: 'A' }]}>
            <SelectPanel.Trigger />
            <SelectPanel.Popover>
              <SelectPanel.List />
            </SelectPanel.Popover>
          </SelectPanel.Root>
        ),
        '.rdk-select-panel__trigger',
      ],
    ];

    for (const [name, element, selector] of cases) {
      const { container, unmount } = render(element());
      const node = container.querySelector(selector);
      expect(node, name).not.toBeNull();
      expect(node, name).toHaveAttribute('data-rdk-sheen', 'true');
      unmount();
    }
  });

  it('keeps one sheen inside a group and suppresses the inner control', () => {
    const surfaces = css('styles/surfaces.css');
    expect(surfaces).toMatch(/\.rdk-field__group \[data-rdk-sheen\][\s\S]*?background-image:\s*none/);
    expect(surfaces).toMatch(/\.rdk-date__group \[data-rdk-sheen\][\s\S]*?background-image:\s*none/);
    expect(surfaces).toMatch(/\.rdk-select__field \[data-rdk-sheen\][\s\S]*?background-image:\s*none/);
    const { container } = render(
      <TextField.Root aria-label='Name'>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>,
    );
    expect(container.querySelector('.rdk-field__group')).toHaveAttribute('data-rdk-sheen', 'true');
    expect(container.querySelector('.rdk-field__control')).toHaveAttribute('data-rdk-sheen', 'true');
  });

  it('does not put the sheen on the transparent input inside a group', () => {
    const { container } = render(
      <ComboBox.Root aria-label='City'>
        <ComboBox.Group>
          <ComboBox.Input />
        </ComboBox.Group>
      </ComboBox.Root>,
    );
    expect(container.querySelector('.rdk-combobox__group')).toHaveAttribute('data-rdk-sheen', 'true');
    expect(container.querySelector('.rdk-combobox__input')).not.toHaveAttribute('data-rdk-sheen');
  });
});

describe('field shape and surface axes', () => {
  it('defaults to rounded/solid and publishes the attributes on the root', () => {
    const cases: [string, () => React.ReactElement, string][] = [
      ['search', () => <SearchField label='Search' />, '.rdk-search'],
      [
        'text',
        () => (
          <TextField.Root aria-label='Name'>
            <TextField.Control />
          </TextField.Root>
        ),
        '.rdk-field',
      ],
      [
        'select',
        () => (
          <Select.Root aria-label='Plan'>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
          </Select.Root>
        ),
        '.rdk-select',
      ],
      [
        'combo',
        () => (
          <ComboBox.Root aria-label='City'>
            <ComboBox.Group>
              <ComboBox.Input />
            </ComboBox.Group>
          </ComboBox.Root>
        ),
        '.rdk-combobox',
      ],
      [
        'number',
        () => (
          <NumberField.Root aria-label='Seats'>
            <NumberField.Group>
              <NumberField.Input />
            </NumberField.Group>
          </NumberField.Root>
        ),
        '.rdk-number',
      ],
      [
        'date',
        () => (
          <DateField.Root aria-label='Date'>
            <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          </DateField.Root>
        ),
        '.rdk-date',
      ],
      [
        'time',
        () => (
          <TimeField.Root aria-label='Time'>
            <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
          </TimeField.Root>
        ),
        '.rdk-date',
      ],
      [
        'prompt',
        () => (
          <PromptInput
            label='Message'
            onSubmit={() => {}}
          />
        ),
        '.rdk-prompt',
      ],
    ];
    for (const [name, element, selector] of cases) {
      const { container, unmount } = render(element());
      const root = container.querySelector(selector);
      expect(root, name).not.toBeNull();
      expect(root, name).toHaveAttribute('data-shape', 'rounded');
      expect(root, name).toHaveAttribute('data-surface', 'solid');
      unmount();
    }
  });

  it('publishes pill and glass on SearchField and marks the painted group as glass', () => {
    const { container } = render(
      <SearchField
        label='Search'
        shape='pill'
        surface='glass'
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-shape', 'pill');
    expect(root).toHaveAttribute('data-surface', 'glass');
    const group = container.querySelector('.rdk-search__group');
    expect(group).toHaveAttribute('data-rdk-field-glass', 'true');
    expect(group).toHaveAttribute('data-rdk-sheen', 'true');
  });

  it('propagates shape and surface to TextField group and control', () => {
    const { container } = render(
      <TextField.Root
        aria-label='Name'
        shape='pill'
        surface='glass'
        defaultValue='Ada'
      >
        <TextField.Group>
          <TextField.Addon>@</TextField.Addon>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>,
    );
    const root = container.querySelector('.rdk-field');
    expect(root).toHaveAttribute('data-shape', 'pill');
    expect(root).toHaveAttribute('data-surface', 'glass');
    expect(container.querySelector('.rdk-field__group')).toHaveAttribute('data-rdk-field-glass', 'true');
    expect(container.querySelector('.rdk-field__control')).toHaveAttribute('data-rdk-field-glass', 'true');
  });

  it('gives Select and ComboBox pill/glass on their trigger and group', () => {
    const select = render(
      <Select.Root
        aria-label='Plan'
        shape='pill'
        surface='glass'
      >
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
      </Select.Root>,
    );
    expect(select.container.querySelector('.rdk-select')).toHaveAttribute('data-shape', 'pill');
    expect(select.container.querySelector('.rdk-select__trigger')).toHaveAttribute('data-rdk-field-glass', 'true');
    select.unmount();

    const combo = render(
      <ComboBox.Root
        aria-label='City'
        shape='pill'
        surface='glass'
      >
        <ComboBox.Group>
          <ComboBox.Input />
        </ComboBox.Group>
      </ComboBox.Root>,
    );
    expect(combo.container.querySelector('.rdk-combobox')).toHaveAttribute('data-shape', 'pill');
    expect(combo.container.querySelector('.rdk-combobox__group')).toHaveAttribute('data-rdk-field-glass', 'true');
    combo.unmount();
  });

  it('does not add the axes to TextArea or CodeEditor', () => {
    const { container } = render(
      <TextArea.Root aria-label='Notes'>
        <TextArea.Control />
      </TextArea.Root>,
    );
    expect(container.querySelector('.rdk-field')).not.toHaveAttribute('data-shape');
    expect(container.querySelector('.rdk-field')).not.toHaveAttribute('data-surface');
    const editor = render(
      <CodeEditor
        label='Code'
        defaultValue='{}'
      />,
    );
    expect(editor.container.querySelector('.rdk-code-editor')).not.toHaveAttribute('data-shape');
  });

  it('keeps tags their own shape inside a pill Select field', () => {
    const renderMulti = (shape: 'rounded' | 'pill') =>
      render(
        <Select.Root
          aria-label='Tags'
          selectionMode='multiple'
          shape={shape}
          items={[{ id: 'a', label: 'Alpha' }]}
          defaultSelectedKeys={['a']}
        >
          <Select.Label>Tags</Select.Label>
          <Select.Field>
            <Select.Tags />
            <Select.Trigger />
          </Select.Field>
        </Select.Root>,
      );
    const rounded = renderMulti('rounded');
    const roundedTagShape = rounded.container.querySelector('.rdk-tag')?.getAttribute('data-shape');
    rounded.unmount();
    const pill = renderMulti('pill');
    expect(pill.container.querySelector('.rdk-select')).toHaveAttribute('data-shape', 'pill');
    expect(pill.container.querySelector('.rdk-select__field')).not.toHaveAttribute('data-rdk-field-glass');
    expect(pill.container.querySelector('.rdk-tag')?.getAttribute('data-shape')).toBe(roundedTagShape);
  });
});

describe('field axes CSS contract', () => {
  const surfaces = css('styles/surfaces.css');

  it('uses the existing glass trio and blur-surface with a solid fallback', () => {
    const block = surfaces.slice(surfaces.indexOf('[data-rdk-field-glass]'), surfaces.indexOf('Saturated fills'));
    expect(block).toContain('background-color: var(--rdk-color-glass)');
    expect(block).toContain('border-color: var(--rdk-color-glass-border)');
    expect(block).toContain('var(--rdk-color-glass-highlight)');
    expect(block).toContain('backdrop-filter: blur(var(--rdk-blur-surface))');
    expect(block).toContain('@supports not (backdrop-filter: blur(1px))');
    expect(block).toContain('background-color: var(--rdk-color-bg-surface)');
  });

  it('keeps solid ink and a visible focus ring on glass', () => {
    expect(surfaces).toContain('[data-rdk-field-glass][data-focus-visible]');
    expect(surfaces).toContain('[data-rdk-field-glass]:focus-within');
    expect(surfaces).toContain('0 0 0 1px var(--rdk-color-focus-ring)');
    expect(css('components/search-field/search-field.css')).toContain('color: var(--rdk-color-fg-default)');
  });

  it('maps pill to the pill radius on every family with the axes', () => {
    expect(css('components/search-field/search-field.css')).toContain('--rdk-search-radius: var(--rdk-radius-pill)');
    expect(css('components/text-field/text-field.css')).toContain(
      ".rdk-field[data-shape='pill'] {\n    --rdk-field-radius: var(--rdk-radius-pill);",
    );
    expect(css('components/select/select.css')).toContain(".rdk-select[data-shape='pill'] .rdk-select__trigger");
    expect(css('components/combo-box/combo-box.css')).toContain(
      ".rdk-combobox[data-shape='pill'] .rdk-combobox__group",
    );
    expect(css('components/number-field/number-field.css')).toContain(
      ".rdk-number[data-shape='pill'] .rdk-number__group",
    );
    expect(css('components/date-field/date-field.css')).toContain(".rdk-date[data-shape='pill'] .rdk-date__group");
    expect(css('components/prompt-input/prompt-input.css')).toContain(
      ".rdk-prompt[data-shape='pill'] .rdk-prompt__field",
    );
  });

  it('travels to clear buttons and addons but not tags', () => {
    expect(css('components/search-field/search-field.css')).toContain(
      ".rdk-search[data-shape='pill'] .rdk-search__clear",
    );
    const textField = css('components/text-field/text-field.css');
    expect(textField).toContain(".rdk-field[data-shape='pill'] .rdk-field__clear");
    expect(textField).toContain(".rdk-field[data-shape='pill'] .rdk-field__addon");
    expect(css('components/tag-group/tag-group.css')).not.toContain("[data-shape='pill'] .rdk-tag");
  });
});
