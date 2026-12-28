import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { DatePicker } from '@patricktabar/redrick-react/date-picker';
import { DateRangePicker } from '@patricktabar/redrick-react/date-range-picker';
import { NumberField } from '@patricktabar/redrick-react/number-field';
import { Radio, RadioGroup } from '@patricktabar/redrick-react/radio';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Select } from '@patricktabar/redrick-react/select';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TextArea } from '@patricktabar/redrick-react/text-area';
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

/**
 * The matrix is a table, not a list of forms: one row per control, one column per size, hairlines between rows.
 * The label column and the three size columns share one grid template so the header sits exactly over the
 * controls; the container scrolls sideways instead of squeezing a date range under its neighbour.
 */
const GRID = '9.5rem repeat(3, minmax(17rem, 1fr))';

const cell: React.CSSProperties = { display: 'grid', gap: 'var(--rdk-space-100)', minInlineSize: 0 };
const label: React.CSSProperties = {
  fontFamily: 'var(--rdk-font-family-sans)',
  fontSize: 11,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  lineHeight: '18px',
  color: 'var(--rdk-color-fg-muted)',
};

function Row({
  title,
  name,
  children,
  last = false,
}: {
  title: string;
  name: string;
  children: (size: (typeof sizes)[number]) => React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: GRID,
        gap: 'var(--rdk-space-400)',
        alignItems: 'start',
        paddingBlock: 'var(--rdk-space-400)',
        borderBlockEnd: last ? undefined : '1px solid var(--rdk-color-border-subtle)',
      }}
    >
      <div style={{ ...label, paddingBlockStart: 1 }}>{title}</div>
      {sizes.map((size) => (
        <div
          key={size}
          data-control={name}
          data-size={size}
          style={cell}
        >
          {children(size)}
        </div>
      ))}
    </div>
  );
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ overflowX: 'auto', maxInlineSize: '100%' }}>
      <div style={{ display: 'grid', minInlineSize: '62rem', maxInlineSize: '74rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: GRID,
            gap: 'var(--rdk-space-400)',
            paddingBlockEnd: 'var(--rdk-space-300)',
            borderBlockEnd: '1px solid var(--rdk-color-border-default)',
          }}
        >
          <span style={{ ...label, color: 'var(--rdk-color-fg-subtle)' }}>control</span>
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
              <TextField.Group>
                <TextField.Control />
                <TextField.Clear />
              </TextField.Group>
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

      <Row
        title='Date picker'
        name='date-picker'
      >
        {(size) => (
          <div style={cell}>
            <DatePicker.Root size={size}>
              <DatePicker.Label>Release</DatePicker.Label>
              <DatePicker.Group>
                <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
                <DatePicker.Button aria-label='Open calendar' />
              </DatePicker.Group>
            </DatePicker.Root>
          </div>
        )}
      </Row>

      <Row
        title='Date range'
        name='date-range'
      >
        {(size) => (
          <div style={cell}>
            <DateRangePicker.Root size={size}>
              <DateRangePicker.Label>Window</DateRangePicker.Label>
              <DateRangePicker.Group>
                <DateRangePicker.StartInput>{(segment) => <DateRangePicker.Segment segment={segment} />}</DateRangePicker.StartInput>
                <DateRangePicker.EndInput>{(segment) => <DateRangePicker.Segment segment={segment} />}</DateRangePicker.EndInput>
                <DateRangePicker.Button aria-label='Open calendar' />
              </DateRangePicker.Group>
            </DateRangePicker.Root>
          </div>
        )}
      </Row>

      <Row title='Search field' name='search-field'>
        {(size) => (
          <div style={cell}>
            <SearchField
              size={size}
              label='Search'
              placeholder='Deployments'
            />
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
                <ComboBox.List>
                  {(item) => {
                    const city = item as { id: string; name: string };
                    return <ComboBox.Item id={city.id}>{city.name}</ComboBox.Item>;
                  }}
                </ComboBox.List>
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

      <Row title='Switch' name='switch' last>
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
    </div>
  ),
};

export const MixedRow: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: 'var(--rdk-space-400)',
        maxInlineSize: '32rem',
      }}
    >
      <TextField.Root defaultValue='1200'>
        <TextField.Label>Costo al chilometro</TextField.Label>
        <TextField.Group>
          <TextField.Addon side='start'>€</TextField.Addon>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>
      <Select.Root defaultSelectedKey='team'>
        <Select.Label>Prezzario regionale</Select.Label>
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

/** Prefixes, suffixes, icons and a clear affordance: the four things a real field needs. */
export const Affixes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxInlineSize: '24rem' }}>
      <TextField.Root defaultValue='1200'>
        <TextField.Label>Budget</TextField.Label>
        <TextField.Group>
          <TextField.Addon side='start'>$</TextField.Addon>
          <TextField.Control />
          <TextField.Addon side='end'>USD</TextField.Addon>
          <TextField.Clear />
        </TextField.Group>
      </TextField.Root>

      <TextField.Root
        defaultValue='apollo-console'
        size='sm'
      >
        <TextField.Label>Slug</TextField.Label>
        <TextField.Group>
          <TextField.Addon side='start'>acme.dev/</TextField.Addon>
          <TextField.Control />
        </TextField.Group>
      </TextField.Root>

      <TextField.Root defaultValue='Ada Lovelace'>
        <TextField.Label>Owner</TextField.Label>
        <TextField.Group>
          <TextField.Addon side='start'>{'@'}</TextField.Addon>
          <TextField.Control />
          <TextField.Clear label='Clear owner' />
        </TextField.Group>
      </TextField.Root>

      <TextField.Root>
        <TextField.Label>Empty</TextField.Label>
        <TextField.Group>
          <TextField.Control placeholder='No value — no clear button' />
          <TextField.Clear />
        </TextField.Group>
      </TextField.Root>
    </div>
  ),
};

/**
 * A counter belongs beside the description, never inside the input. Three states: plenty of room,
 * 92% (warning tone), and a value that arrived longer than the limit (danger tone, because
 * `maxLength` stops typing — it does not truncate what the app passed in).
 */
export const Counter: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxInlineSize: 360 }}>
      <TextField.Root
        defaultValue='Short note'
        maxLength={40}
      >
        <TextField.Label>Release note</TextField.Label>
        <TextField.Group>
          <TextField.Control placeholder='What changed?' />
        </TextField.Group>
        <TextField.Count />
      </TextField.Root>

      <TextField.Root
        defaultValue='Draft copy that is nearly at the end of its limit'
        maxLength={53}
      >
        <TextField.Label>Near the limit</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
        <TextField.Count />
      </TextField.Root>

      <TextField.Root
        defaultValue='This value arrived from the server and is longer than the field allows'
        maxLength={64}
      >
        <TextField.Label>Over the limit</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
        <TextField.Count />
      </TextField.Root>
    </div>
  ),
};

/** The multiline field counts the same way: the context is shared, the anatomy is not. */
export const CounterMultiline: Story = {
  render: () => (
    <div style={{ maxInlineSize: 420 }}>
      <TextArea.Root
        defaultValue='Shipped the toast actions, the textarea counter and the pause-on-hover.'
        maxLength={140}
      >
        <TextArea.Label>Changelog entry</TextArea.Label>
        <TextArea.Control rows={4} />
        <TextArea.Count />
      </TextArea.Root>
    </div>
  ),
};
