import { SearchField } from '@patricktabar/redrick-react/search-field';
import { CONTROL_SIZES, FIELD_SHAPES, FIELD_SURFACES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Forms/SearchField',
  component: SearchField,
  args: {
    label: 'Search invoices',
    placeholder: 'Invoice ID or customer',
    size: 'md',
    shape: 'rounded',
    surface: 'solid',
  },
  argTypes: controls({
    size: CONTROL_SIZES,
    shape: FIELD_SHAPES,
    surface: FIELD_SURFACES,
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

/** The showcase: a pill search field in glass, floating over a page that is still readable behind it. */
export const PillGlass: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh', overflow: 'hidden' }}>
      <div
        style={{
          display: 'grid',
          gridAutoRows: '1fr',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-400)',
          blockSize: '100vh',
        }}
      >
        {Array.from({ length: 9 }, (_, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0 var(--rdk-space-200)',
              borderRadius: 'var(--rdk-radius-sm)',
              background: index % 3 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
              color: 'var(--rdk-color-fg-muted)',
              fontFamily: 'var(--rdk-font-family-label-md)',
              fontSize: 'var(--rdk-font-size-label-md)',
            }}
          >
            Invoice INV-{1042 + index} · Apollo
          </div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          insetBlockStart: 'var(--rdk-space-400)',
          insetInline: 'var(--rdk-space-400)',
          maxWidth: 420,
        }}
      >
        <SearchField
          label='Search invoices'
          placeholder='Invoice ID or customer'
          defaultValue='acme'
          shape='pill'
          surface='glass'
        />
      </div>
    </div>
  ),
};
