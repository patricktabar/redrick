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
