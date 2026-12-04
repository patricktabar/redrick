import { SegmentedControl } from '@patricktabar/redrick-react/segmented-control';
import { I18nProvider } from 'react-aria-components';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl.Root,
} satisfies Meta<typeof SegmentedControl.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <SegmentedControl.Root
      aria-label='Time range'
      selectionMode='single'
      defaultSelectedKeys={['7d']}
    >
      <SegmentedControl.Item id='24h'>24h</SegmentedControl.Item>
      <SegmentedControl.Item id='7d'>7 days</SegmentedControl.Item>
      <SegmentedControl.Item id='30d'>30 days</SegmentedControl.Item>
      <SegmentedControl.Item id='90d'>90 days</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

/** The thumb travels; the value does not change until you let go. */
export const Controlled: Story = {
  render: () => {
    const Panel = () => {
      const [range, setRange] = useState<string>('7d');
      return (
        <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
          <SegmentedControl.Root
            aria-label='Time range'
            selectionMode='single'
            selectedKeys={[range]}
            onSelectionChange={(keys) => setRange([...keys][0] as string)}
          >
            <SegmentedControl.Item id='24h'>24h</SegmentedControl.Item>
            <SegmentedControl.Item id='7d'>7 days</SegmentedControl.Item>
            <SegmentedControl.Item id='30d'>30 days</SegmentedControl.Item>
          </SegmentedControl.Root>
          <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>Showing the last {range.replace('d', ' days').replace('h', ' hours')}.</p>
        </div>
      );
    };
    return <Panel />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', justifyItems: 'start' }}>
      <SegmentedControl.Root aria-label='Small' selectionMode='single' size='sm' defaultSelectedKeys={['a']}>
        <SegmentedControl.Item id='a'>Day</SegmentedControl.Item>
        <SegmentedControl.Item id='b'>Week</SegmentedControl.Item>
      </SegmentedControl.Root>
      <SegmentedControl.Root aria-label='Medium' selectionMode='single' defaultSelectedKeys={['a']}>
        <SegmentedControl.Item id='a'>Day</SegmentedControl.Item>
        <SegmentedControl.Item id='b'>Week</SegmentedControl.Item>
      </SegmentedControl.Root>
      <SegmentedControl.Root aria-label='Large' selectionMode='single' size='lg' defaultSelectedKeys={['a']}>
        <SegmentedControl.Item id='a'>Day</SegmentedControl.Item>
        <SegmentedControl.Item id='b'>Week</SegmentedControl.Item>
      </SegmentedControl.Root>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <SegmentedControl.Root aria-label='Disabled' selectionMode='single' defaultSelectedKeys={['a']}>
      <SegmentedControl.Item id='a'>Day</SegmentedControl.Item>
      <SegmentedControl.Item id='b' isDisabled>
        Week
      </SegmentedControl.Item>
      <SegmentedControl.Item id='c'>Month</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

/**
 * Right-to-left: the same control, mirrored. `I18nProvider` is how React Aria is told — a `dir` attribute on a
 * wrapper changes the CSS but not the locale the hook reads.
 */
export const Rtl: Story = {
  render: () => (
    <I18nProvider locale='ar-AE'>
      <div dir='rtl' style={{ inlineSize: 380 }}>
        <SegmentedControl.Root aria-label='النطاق' defaultSelectedKeys={['30d']} selectionMode='single'>
          <SegmentedControl.Item id='24h'>24 ساعة</SegmentedControl.Item>
          <SegmentedControl.Item id='7d'>7 أيام</SegmentedControl.Item>
          <SegmentedControl.Item id='30d'>30 يومًا</SegmentedControl.Item>
        </SegmentedControl.Root>
      </div>
    </I18nProvider>
  ),
};
