import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { Select } from '@patricktabar/redrick-react/select';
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
          <Select.Trigger>Choose frameworks</Select.Trigger>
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

