import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Forms/ComboBox', component: ComboBox.Root } satisfies Meta<typeof ComboBox.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const cities = ['Amsterdam', 'Berlin', 'Copenhagen', 'Lisbon', 'Madrid', 'Paris', 'Rome'];

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ComboBox.Root>
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input placeholder='Start typing' />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {cities.map((c) => (
              <ComboBox.Item
                key={c}
                id={c}
              >
                {c}
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    </div>
  ),
};

export const Selected: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ComboBox.Root defaultSelectedKey='Berlin'>
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {cities.map((c) => (
              <ComboBox.Item
                key={c}
                id={c}
              >
                {c}
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ComboBox.Root
        isDisabled
        defaultSelectedKey='Rome'
      >
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            <ComboBox.Item id='Rome'>Rome</ComboBox.Item>
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    </div>
  ),
};

/** A municipality picker with the hint that says what the choice changes. */
function ComboBoxRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-150)', maxWidth: 440 }}>
      <ComboBox.Root defaultSelectedKey={copy.town.options[0]}>
        <ComboBox.Label>{copy.town.label}</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {copy.town.options.map((option) => (
              <ComboBox.Item
                key={option}
                id={option}
              >
                {option}
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.town.hint}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <ComboBoxRealContent /> };

const assignments = [
  { id: 'ada', label: 'Ada Lovelace' },
  { id: 'grace', label: 'Grace Hopper' },
  { id: 'alan', label: 'Alan Turing' },
  { id: 'edsger', label: 'Edsger Dijkstra' },
  { id: 'barbara', label: 'Barbara Liskov' },
  { id: 'donald', label: 'Donald Knuth' },
];

/**
 * The autocomplete that accepts more than one answer. Typing filters, picking turns the name into a tag and
 * clears the field, and the list stays open for the next one.
 */
function MultiplePeople() {
    const [keys, setKeys] = useState<Set<Key>>(new Set<Key>(['ada']));
    return (
      <div style={{ maxWidth: 380 }}>
        <ComboBox.Root
          selectionMode='multiple'
          items={assignments}
          selectedKeys={keys}
          onSelectionChange={setKeys}
          placeholder='Search people'
          removeLabel='Remove'
        >
          <ComboBox.Label>Assignees</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Input />
          </ComboBox.Group>
          <ComboBox.Popover />
        </ComboBox.Root>
      </div>
    );
}

export const Multiple: Story = {
  render: () => <MultiplePeople />,
};

