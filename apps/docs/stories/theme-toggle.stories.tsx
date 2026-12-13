import { ThemeToggle } from '@patricktabar/redrick-react/theme-toggle';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/ThemeToggle',
  component: ThemeToggle,
  parameters: { layout: 'centered' },
  args: { storageKey: 'storybook.theme.scheme', size: 'md' },
} satisfies Meta<typeof ThemeToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

/** light → dark → system → light, announced: the state now and the action next. */
export const Playground: Story = {};

/**
 * One state in the product's own hand. `icons` and `labels` replace a state at a time — the light glyph here is
 * a star and its word is "Daylight", while dark and system keep the shipped crescent, monitor and words. The
 * icon needs no size of its own: the control's slot is the glyph box, and a nested `svg` fills it.
 */
export const CustomGlyph: Story = {
  args: {
    storageKey: 'storybook.theme.scheme.custom',
    labels: { light: 'Daylight', system: 'Auto' },
    icons: {
      light: (
        <svg
          viewBox='0 0 16 16'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.7142857142857142'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M8 1.8 9.9 6.1 14.2 8 9.9 9.9 8 14.2 6.1 9.9 1.8 8 6.1 6.1z' />
        </svg>
      ),
    },
  },
};

export const Italian: Story = {
  args: {
    storageKey: 'storybook.theme.scheme.it',
    labels: {
      light: 'Chiaro',
      dark: 'Scuro',
      system: 'Sistema',
      nextLight: 'Passa a chiaro',
      nextDark: 'Passa a scuro',
      nextSystem: 'Segui il sistema',
    },
  },
};

/** The scheme control in the story's language, with the labels a product ships. */
function ThemeToggleRealContent() {
  const copy = useRealCopy();
  return (
    <ThemeToggle
      storageKey='storybook.real-content.theme'
      labels={copy.theme}
    />
  );
}

export const RealContent: Story = { render: () => <ThemeToggleRealContent /> };
