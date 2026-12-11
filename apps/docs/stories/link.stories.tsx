import { Link, type LinkEmphasis } from '@patricktabar/redrick-react/link';
import { Text } from '@patricktabar/redrick-react/typography';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { children: 'Read the docs', href: '#docs', emphasis: 'inline', tone: 'accent', size: 'md' },
  argTypes: {
    emphasis: { control: 'inline-radio', options: ['inline', 'solid', 'soft', 'surface', 'outline', 'ghost'] },
    tone: { control: 'inline-radio', options: ['neutral', 'accent', 'danger', 'success', 'warning'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const EMPHASES: LinkEmphasis[] = ['inline', 'solid', 'soft', 'surface', 'outline', 'ghost'];

export const Emphases: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      {EMPHASES.map((emphasis) => (
        <Link
          {...args}
          key={emphasis}
          emphasis={emphasis}
        >
          {emphasis}
        </Link>
      ))}
    </div>
  ),
};

export const InlineInProse: Story = {
  render: (args) => (
    <Text
      as='p'
      size='body-lg'
    >
      Tokens are documented in <Link {...args}>Foundations/Tokens</Link>, and the coverage gate lives in{' '}
      <Link {...args}>tools/coverage.ts</Link>.
    </Text>
  ),
};

export const External: Story = {
  args: {
    href: 'https://react-spectrum.adobe.com/react-aria/',
    target: '_blank',
    rel: 'noreferrer noopener',
    children: 'React Aria (opens in a new tab)',
    endIcon: <span aria-hidden>↗</span>,
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Link
        {...args}
        size='sm'
        emphasis='solid'
      >
        Small
      </Link>
      <Link
        {...args}
        size='md'
        emphasis='solid'
      >
        Medium
      </Link>
      <Link
        {...args}
        size='lg'
        emphasis='solid'
      >
        Large
      </Link>
    </div>
  ),
};

export const Disabled: Story = { args: { isDisabled: true, emphasis: 'outline' } };

/** Two links from a real page: one to the thing, one to the attachment that proves it. */
function LinkRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)' }}>
      <Link href='#'>{copy.links.detail}</Link>
      <Link href='#'>{copy.links.file}</Link>
    </div>
  );
}

export const RealContent: Story = { render: () => <LinkRealContent /> };
