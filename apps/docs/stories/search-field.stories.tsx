import { SearchField } from '@patricktabar/redrick-react/search-field';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Forms/SearchField',
  component: SearchField,
  args: { label: 'Search invoices', placeholder: 'Invoice ID or customer', size: 'md' },
  argTypes: controls({
    size: CONTROL_SIZES,
    isDisabled: { control: 'boolean' },
    label: { type: 'ReactNode' },
    placeholder: { type: 'string' },
  }),
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithValue: Story = { args: { defaultValue: 'acme' } };

export const WithVisibleLabel: Story = {
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <SearchField.Root
        {...args}
        label={undefined}
      >
        <SearchField.Label>Search invoices</SearchField.Label>
        <SearchField.Control placeholder={args.placeholder} />
      </SearchField.Root>
    </div>
  ),
};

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

/** A search with a real term in it, at the width a page header gives it. */
function SearchFieldRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 420 }}>
      <SearchField
        label={copy.inputs.search.label}
        placeholder={copy.inputs.search.placeholder}
        defaultValue={copy.inputs.search.value}
      />
    </div>
  );
}

export const RealContent: Story = { render: () => <SearchFieldRealContent /> };
