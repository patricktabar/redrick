import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/ComboBox', component: ComboBox.Root } satisfies Meta<typeof ComboBox.Root>;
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
