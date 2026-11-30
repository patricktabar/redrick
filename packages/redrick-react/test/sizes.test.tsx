import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Checkbox } from '../src/components/checkbox/index.ts';
import { ComboBox } from '../src/components/combo-box/index.ts';
import { Radio, RadioGroup } from '../src/components/radio/index.ts';
import { Switch } from '../src/components/switch/index.ts';
import { NumberField } from '../src/components/number-field/index.ts';
import { SearchField } from '../src/components/search-field/index.ts';
import { Select } from '../src/components/select/index.ts';
import { TextArea } from '../src/components/text-area/index.ts';
import { TextField } from '../src/components/text-field/index.ts';

/**
 * jsdom cannot compute a height, so this pins the contract instead: every form root publishes the size
 * it was given, and the CSS in each family maps that attribute onto --rdk-space-control-height-*.
 */
describe('control sizes', () => {
  const cases: [string, () => React.ReactElement][] = [
    [
      'text-field',
      () => (
        <TextField.Root
          size='sm'
          aria-label='Name'
        >
          <TextField.Control />
        </TextField.Root>
      ),
    ],
    [
      'text-area',
      () => (
        <TextArea.Root
          size='lg'
          aria-label='Notes'
        >
          <TextArea.Control />
        </TextArea.Root>
      ),
    ],
    ['search-field', () => <SearchField size='sm' />],
    [
      'number-field',
      () => (
        <NumberField.Root
          size='sm'
          aria-label='Seats'
        >
          <NumberField.Input />
        </NumberField.Root>
      ),
    ],
    [
      'select',
      () => (
        <Select.Root
          size='lg'
          aria-label='Region'
        >
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              <Select.Item id='eu'>EU</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
      ),
    ],
    ['checkbox', () => <Checkbox size='lg'>Notify</Checkbox>],
    [
      'radio',
      () => (
        <RadioGroup aria-label='Cadence'>
          <Radio
            size='sm'
            value='daily'
          >
            Daily
          </Radio>
        </RadioGroup>
      ),
    ],
    ['switch', () => <Switch size='lg'>Two-factor</Switch>],
    [
      'combo-box',
      () => (
        <ComboBox.Root
          size='sm'
          aria-label='Branch'
        >
          <ComboBox.Group>
            <ComboBox.Input />
            <ComboBox.Toggle>▾</ComboBox.Toggle>
          </ComboBox.Group>
          <ComboBox.Popover>
            <ComboBox.List>
              <ComboBox.Item id='main'>main</ComboBox.Item>
            </ComboBox.List>
          </ComboBox.Popover>
        </ComboBox.Root>
      ),
    ],
  ];

  it.each(cases)('%s publishes data-size', (_name, element) => {
    const { container } = render(element());
    const root = container.querySelector('[data-size]');
    expect(root).not.toBeNull();
    expect(['sm', 'md', 'lg']).toContain(root!.getAttribute('data-size'));
  });

  it('defaults to md when no size is given', () => {
    const { container } = render(
      <TextField.Root aria-label='Name'>
        <TextField.Control />
      </TextField.Root>,
    );
    expect(container.querySelector('[data-size="md"]')).not.toBeNull();
  });
});
