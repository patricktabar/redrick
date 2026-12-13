import { printBanner, RedrickProvider, WORDMARK } from '@patricktabar/redrick-react/devtools';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * The watermark goes to the console, not to the canvas: open the browser console on this page. The two
 * scheme variants are the devtools theme you are already using — flip the OS or the devtools scheme and the
 * accent follows.
 */
const meta = {
  title: 'Tools/Console watermark',
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The opt-in API: `banner` on the provider, printed once when the tree mounts. */
export const Provider: Story = {
  render: () => (
    <RedrickProvider banner>
      <p style={{ margin: 0, maxWidth: '34ch', fontSize: 14, lineHeight: 1.5 }}>
        Printed once, on mount. Open the console — reload prints it again; re-rendering the story does not.
      </p>
    </RedrickProvider>
  ),
};

/** The same block on demand, for an app that wants a button instead of mount-time output. */
export const OnDemand: Story = {
  render: () => (
    <button
      type='button'
      style={{ font: 'inherit', padding: '8px 12px' }}
      onClick={() => printBanner()}
    >
      Print the watermark
    </button>
  ),
};

/** The art itself, at the size the console renders it. It takes the page's ink; the console's, in situ. */
export const Wordmark: Story = {
  render: () => (
    <pre
      style={{
        margin: 0,
        fontFamily: 'var(--rdk-font-family-mono)',
        fontSize: 11,
        lineHeight: 1.1,
        color: 'var(--rdk-color-fg-default)',
      }}
    >
      {WORDMARK}
    </pre>
  ),
};
