import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { NumberField } from '@patricktabar/redrick-react/number-field';
import { Radio, RadioGroup } from '@patricktabar/redrick-react/radio';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Select } from '@patricktabar/redrick-react/select';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * Every control at every size, in one grid. This exists because "consistent across sizes" is a claim
 * that has to be measured, not asserted: the same row of the grid is the same control, and the same
 * column is the same size token.
 */
const meta = { title: 'Foundations/Form controls' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sizes = ['sm', 'md', 'lg'] as const;
const cities = ['Amsterdam', 'Berlin', 'Copenhagen'];

const cell: React.CSSProperties = { display: 'grid', gap: 'var(--rdk-space-100)', minInlineSize: '11rem' };
const label: React.CSSProperties = {
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--rdk-color-fg-muted)',
};

function Row({
  title,
  name,
  children,
}: {
  title: string;
  name: string;
  children: (size: (typeof sizes)[number]) => React.ReactNode;
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '9rem repeat(3, 1fr)', gap: 'var(--rdk-space-400)', alignItems: 'start' }}>
      <div style={{ ...label, paddingBlockStart: 'var(--rdk-space-200)' }}>{title}</div>
      {sizes.map((size) => (
        <div
          key={size}
          data-control={name}
          data-size={size}
        >
          {children(size)}
        </div>
      ))}
    </div>
  );
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-500)', justifyItems: 'start' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '9rem repeat(3, 1fr)', gap: 'var(--rdk-space-400)' }}>
        <span />
        {sizes.map((size) => (
          <span
            key={size}
            style={label}
          >
            {size}
          </span>
        ))}
      </div>

      <Row title='Text field' name='text-field'>
        {(size) => (
          <div style={cell}>
            <TextField.Root
              size={size}
              defaultValue='Apollo'
            >
              <TextField.Label>Project</TextField.Label>
              <TextField.Control />
            </TextField.Root>
          </div>
        )}
      </Row>

      <Row title='Number field' name='number-field'>
        {(size) => (
          <div style={cell}>
            <NumberField.Root
              size={size}
              defaultValue={3}
            >
              <NumberField.Label>Replicas</NumberField.Label>
              <NumberField.Group>
                <NumberField.Decrement>−</NumberField.Decrement>
                <NumberField.Input />
                <NumberField.Increment>+</NumberField.Increment>
              </NumberField.Group>
            </NumberField.Root>
          </div>
        )}
      </Row>

      <Row title='Date field' name='date-field'>
        {(size) => (
          <div style={cell}>
            <DateField.Root size={size}>
              <DateField.Label>Due</DateField.Label>
              <DateField.Group>
                <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
              </DateField.Group>
            </DateField.Root>
          </div>
        )}
      </Row>

      <Row title='Search field' name='search-field'>
        {(size) => (
          <div style={cell}>
            <div>
              <SearchField
                size={size === 'lg' ? 'md' : size}
                label='Search'
                placeholder='Deployments'
              />
              {size === 'lg' ? (
                <span style={{ fontSize: 11, color: 'var(--rdk-color-fg-subtle)' }}>
                  no lg — falls back to md
                </span>
              ) : null}
            </div>
          </div>
        )}
      </Row>

      <Row title='Select' name='select'>
        {(size) => (
          <div style={cell}>
            <Select.Root
              size={size}
              defaultSelectedKey='team'
            >
              <Select.Label>Plan</Select.Label>
              <Select.Trigger>
                <Select.Value />
              </Select.Trigger>
              <Select.Popover>
                <Select.List>
                  <Select.Item id='solo'>Solo</Select.Item>
                  <Select.Item id='team'>Team</Select.Item>
                </Select.List>
              </Select.Popover>
            </Select.Root>
          </div>
        )}
      </Row>

      <Row title='Combobox' name='combobox'>
        {(size) => (
          <div style={cell}>
            <ComboBox.Root
              size={size}
              defaultItems={cities.map((city) => ({ id: city, name: city }))}
            >
              <ComboBox.Label>City</ComboBox.Label>
              <ComboBox.Group>
                <ComboBox.Input />
                <ComboBox.Toggle />
              </ComboBox.Group>
              <ComboBox.Popover>
                <ComboBox.List>{(item) => <ComboBox.Item id={item.id}>{item.name}</ComboBox.Item>}</ComboBox.List>
              </ComboBox.Popover>
            </ComboBox.Root>
          </div>
        )}
      </Row>

      <Row title='Checkbox' name='checkbox'>
        {(size) => (
          <Checkbox
            size={size}
            defaultSelected
          >
            Email me
          </Checkbox>
        )}
      </Row>

      <Row title='Radio' name='radio'>
        {(size) => (
          <RadioGroup
            size={size}
            defaultValue='monthly'
            aria-label='Billing'
          >
            <Radio value='monthly'>Monthly</Radio>
            <Radio value='yearly'>Yearly</Radio>
          </RadioGroup>
        )}
      </Row>

      <Row title='Switch' name='switch'>
        {(size) => (
          <Switch
            size={size}
            defaultSelected
          >
            Notifications
          </Switch>
        )}
      </Row>
    </div>
  ),
};

/** The states that decide whether the set is coherent: invalid, disabled, required, described. */
export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxInlineSize: '22rem' }}>
      <TextField.Root isInvalid>
        <TextField.Label>Invalid</TextField.Label>
        <TextField.Control defaultValue='not-an-email' />
        <TextField.Description>Must be a work address.</TextField.Description>
      </TextField.Root>
      <TextField.Root isDisabled>
        <TextField.Label>Disabled</TextField.Label>
        <TextField.Control defaultValue='Apollo' />
      </TextField.Root>
      <TextField.Root isRequired>
        <TextField.Label>Required</TextField.Label>
        <TextField.Control placeholder='Cannot be empty' />
      </TextField.Root>
      <NumberField.Root isInvalid>
        <NumberField.Label>Invalid number</NumberField.Label>
        <NumberField.Group>
          <NumberField.Decrement>−</NumberField.Decrement>
          <NumberField.Input />
          <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
      <Checkbox isDisabled>Disabled checkbox</Checkbox>
      <RadioGroup
        isDisabled
        defaultValue='monthly'
        aria-label='Disabled group'
      >
        <Radio value='monthly'>Monthly</Radio>
      </RadioGroup>
      <Switch isDisabled>Disabled switch</Switch>
    </div>
  ),
};
