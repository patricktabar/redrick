import { Select } from '@patricktabar/redrick-react/select';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/Select', component: Select.Root } satisfies Meta<typeof Select.Root>;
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
