import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { Persona } from '@patricktabar/redrick-react/persona';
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
          <ComboBox.Tags />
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

const people = [
  { id: 'anna', name: 'Anna Rossi', description: 'Product designer · Milan', initials: 'AR' },
  { id: 'marco', name: 'Marco Bianchi', description: 'Frontend engineer · Turin', initials: 'MB' },
  { id: 'giulia', name: 'Giulia Conti', description: 'Research lead · Bologna', initials: 'GC' },
];

/**
 * Rich options: a `Persona` as the item's content. `textValue` carries the plain name so picking an option
 * fills the input with "Anna Rossi" rather than the concatenated name and description.
 */
export const RichItems: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <ComboBox.Root>
        <ComboBox.Label>Assignee</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input placeholder='Search people' />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {people.map((person) => (
              <ComboBox.Item
                key={person.id}
                id={person.id}
                textValue={person.name}
              >
                <Persona
                  name={person.name}
                  description={person.description}
                  initials={person.initials}
                  size='sm'
                />
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    </div>
  ),
};

/**
 * Rich options in the multiple variant: `items` carries the plain labels that drive filtering, tags and
 * `textValue`, and `renderItem` paints the `Persona` inside each option.
 */
function RichMultiplePeople() {
  const [keys, setKeys] = useState<Set<Key>>(new Set<Key>(['anna']));
  return (
    <div style={{ maxWidth: 360 }}>
      <ComboBox.Root
        selectionMode='multiple'
        items={people.map((person) => ({ id: person.id, label: person.name }))}
        renderItem={(item) => {
          const person = people.find((entry) => entry.id === item.id);
          return person ? (
            <Persona
              name={person.name}
              description={person.description}
              initials={person.initials}
              size='sm'
            />
          ) : (
            item.label
          );
        }}
        selectedKeys={keys}
        onSelectionChange={setKeys}
        placeholder='Search people'
        removeLabel='Remove'
      >
        <ComboBox.Label>Assignees</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Tags />
          <ComboBox.Input />
        </ComboBox.Group>
        <ComboBox.Popover />
      </ComboBox.Root>
    </div>
  );
}

export const RichMultiple: Story = {
  render: () => <RichMultiplePeople />,
};

/** The group takes the pill and glass axes; the listbox itself stays solid. */
export const ShapeAndSurface: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh', padding: 'var(--rdk-space-400)', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridAutoRows: '1fr',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-400)',
        }}
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            style={{
              borderRadius: 'var(--rdk-radius-sm)',
              background: index % 2 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
            }}
          />
        ))}
      </div>
      <div style={{ position: 'relative', maxWidth: 320 }}>
        <ComboBox.Root
          shape='pill'
          surface='glass'
        >
          <ComboBox.Label>City</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Input placeholder='Start typing' />
            <ComboBox.Toggle />
          </ComboBox.Group>
          <ComboBox.Popover>
            <ComboBox.List>
              <ComboBox.Item id='berlin'>Berlin</ComboBox.Item>
              <ComboBox.Item id='milan'>Milan</ComboBox.Item>
            </ComboBox.List>
          </ComboBox.Popover>
        </ComboBox.Root>
      </div>
    </div>
  ),
};
