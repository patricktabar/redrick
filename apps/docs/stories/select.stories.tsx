import { Select } from '@patricktabar/redrick-react/select';
import type { Meta, StoryObj } from '@storybook/react';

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
