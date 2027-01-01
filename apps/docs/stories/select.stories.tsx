import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { Select } from '@patricktabar/redrick-react/select';
import { Persona } from '@patricktabar/redrick-react/persona';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Forms/Select', component: Select.Root } satisfies Meta<typeof Select.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { id: 'solo', label: 'Solo — 1 seat' },
  { id: 'team', label: 'Team — 5 seats' },
  { id: 'enterprise', label: 'Enterprise — unlimited' },
];

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Select.Root>
        <Select.Label>Plan</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            {options.map((o) => (
              <Select.Item
                key={o.id}
                id={o.id}
              >
                {o.label}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

export const WithPlaceholder: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Select.Root placeholder='Choose a region'>
        <Select.Label>Region</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='eu'>Europe</Select.Item>
            <Select.Item id='us'>United States</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Select.Root
        isDisabled
        defaultValue='solo'
      >
        <Select.Label>Plan</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='solo'>Solo</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxWidth: 320 }}>
      <Select.Root isInvalid>
        <Select.Label>Country</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Error>Choose a country</Select.Error>
        <Select.Popover>
          <Select.List>
            <Select.Item id='it'>Italy</Select.Item>
            <Select.Item id='fr'>France</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
      <Select.Root
        selectionMode='multiple'
        isInvalid
        items={[
          { id: 'a', label: 'Cantiere' },
          { id: 'b', label: 'Fornitori' },
        ]}
      >
        <Select.Label>Categories</Select.Label>
        <Select.Trigger>Categories</Select.Trigger>
        <Select.Error>Pick at least one category</Select.Error>
        <Select.Popover>
          <Select.List>
            <Select.Item id='a'>Cantiere</Select.Item>
            <Select.Item id='b'>Fornitori</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

/** The select of a real form: a long option set, a chosen value and the hint that explains it. */
function SelectRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-150)', maxWidth: 440 }}>
      <Select.Root defaultSelectedKey='facade'>
        <Select.Label>{copy.select.label}</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            {copy.select.options.map((option, index) => (
              <Select.Item
                key={option}
                id={index === 0 ? 'facade' : `work-${index}`}
              >
                {option}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.select.hint}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <SelectRealContent /> };

const frameworks = [
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'svelte', label: 'Svelte' },
  { id: 'solid', label: 'Solid' },
  { id: 'angular', label: 'Angular' },
];

/**
 * Several values in one control. The list stays open while choosing — closing on every tick turns picking
 * four things into four openings — and the chosen values sit in the trigger as tags you can take back out.
 */
function MultipleFrameworks() {
  const [keys, setKeys] = useState<Set<Key>>(new Set<Key>(['react', 'svelte']));
  return (
    <div style={{ maxWidth: 380 }}>
      <Select.Root
        selectionMode='multiple'
        items={frameworks}
        selectedKeys={keys}
        onSelectionChange={setKeys}
        removeLabel='Remove'
      >
        <Select.Label>Frameworks</Select.Label>
        <Select.Field>
          <Select.Tags />
          <Select.Trigger>Aggiungi</Select.Trigger>
        </Select.Field>
        <Select.Popover>
          <Select.List>
            {frameworks.map((framework) => (
              <Select.Item
                key={framework.id}
                id={framework.id}
              >
                {framework.label}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  );
}

export const Multiple: Story = {
  render: () => <MultipleFrameworks />,
};

/** Parts are placed where the layout needs them: tags outside the field, or omitted for a dropdown-only summary. */
export const MultipleParts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxWidth: 380 }}>
      <Select.Root
        selectionMode='multiple'
        items={frameworks}
        defaultSelectedKeys={['react', 'svelte']}
      >
        <Select.Label>Tags after the field</Select.Label>
        <Select.Field>
          <Select.Trigger>Aggiungi</Select.Trigger>
        </Select.Field>
        <Select.Tags />
        <Select.Popover>
          <Select.List>
            {frameworks.map((framework) => (
              <Select.Item
                key={framework.id}
                id={framework.id}
              >
                {framework.label}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
      <Select.Root
        selectionMode='multiple'
        items={frameworks}
        defaultSelectedKeys={['vue']}
      >
        <Select.Label>Selection only in the dropdown</Select.Label>
        <Select.Field>
          <Select.Trigger>Choose frameworks</Select.Trigger>
        </Select.Field>
        <Select.Popover>
          <Select.List>
            {frameworks.map((framework) => (
              <Select.Item
                key={framework.id}
                id={framework.id}
              >
                {framework.label}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

const people = [
  { id: 'anna', name: 'Anna Rossi', description: 'Product designer · Milan', initials: 'AR' },
  { id: 'marco', name: 'Marco Bianchi', description: 'Frontend engineer · Turin', initials: 'MB' },
  { id: 'giulia', name: 'Giulia Conti', description: 'Research lead · Bologna', initials: 'GC' },
];

/**
 * Rich options: a `Persona` as the item's content. `textValue` carries the plain name so the trigger
 * (`Select.Value`) shows "Anna Rossi" instead of the concatenated name and description.
 */
export const RichItems: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Select.Root>
        <Select.Label>Assignee</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            {people.map((person) => (
              <Select.Item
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
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  ),
};

/**
 * The trailing edge with a count in it: `Select.ItemDetail` sits at the row's right edge, muted and in tabular numerals so
 * a column of counts lines up. In the `MultiSelect` family the tick shares that slot and follows the detail — the family
 * renders it in every variant and shows it on selection, so a consumer's markup does not change when a filter grows from
 * single to multiple.
 */
export const FacetCounts: Story = {
  render: () => (
    <Select.Root aria-label='Categoria'>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Popover>
        <Select.List>
          {[
            ['cantiere', 'Cantiere', 17],
            ['fornitori', 'Fornitori', 4],
            ['clienti', 'Clienti', 26],
            ['collaboratori', 'Collaboratori', 2],
          ].map(([id, label, count]) => (
            <Select.Item
              key={String(id)}
              id={String(id)}
            >
              {label}
              <Select.ItemDetail>{count}</Select.ItemDetail>
            </Select.Item>
          ))}
        </Select.List>
      </Select.Popover>
    </Select.Root>
  ),
};

/** The trigger takes the same pill and glass axes as the other single-line fields. */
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
      <div style={{ position: 'relative', display: 'grid', gap: 'var(--rdk-space-300)', maxWidth: 320 }}>
        <Select.Root
          shape='pill'
          surface='glass'
          defaultValue='solo'
        >
          <Select.Label>Plan</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              {options.map((o) => (
                <Select.Item
                  key={o.id}
                  id={o.id}
                >
                  {o.label}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <Select.Root
          shape='pill'
          defaultValue='solo'
        >
          <Select.Label>Plan</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              {options.map((o) => (
                <Select.Item
                  key={o.id}
                  id={o.id}
                >
                  {o.label}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popover>
        </Select.Root>
      </div>
    </div>
  ),
};
