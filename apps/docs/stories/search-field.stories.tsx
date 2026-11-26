import { SearchField } from '@patricktabar/redrick-react/search-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SearchField',
  component: SearchField,
  args: { label: 'Search invoices', placeholder: 'Invoice ID or customer', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, isDisabled: { control: 'boolean' } },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithValue: Story = { args: { defaultValue: 'acme' } };

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12 }}>
      <SearchField
        {...args}
        size='sm'
      />
      <SearchField
        {...args}
        size='md'
      />
    </div>
  ),
};

export const InToolbar: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <SearchField {...args} />
      <button type='button'>Filter</button>
      <button type='button'>Export</button>
    </div>
  ),
};
