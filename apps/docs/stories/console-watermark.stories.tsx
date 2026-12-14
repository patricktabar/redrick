import { printBanner, RedrickProvider, ART, ART_PALETTE, toneIndex } from '@patricktabar/redrick-react/devtools';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';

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

/**
 * The art at console metrics, in colour per cell: the glyph is density, the tint is position — warm core,
 * magenta mid, blue edges — with density setting the lightness. This is the *web* rendering, where a span
 * per cell costs nothing; the console cannot do this (it needs ~1,800 style arguments and stops formatting
 * long before that), so the banner itself merges runs and keeps a coarser colour.
 */
function artColor(column: number, row: number, rows: number, columns: number, density: number): string {
  const dx = (column - columns / 2) / (columns * 0.5);
  const dy = (row - rows / 2) / (rows * 0.5);
  const distance = Math.min(1, Math.hypot(dx, dy));
  // 35° → magenta → 220°: the short way round, so the ramp never passes through green.
  const hue = (35 - 185 * distance ** 1.15 + 360) % 360;
  const saturation = 95 - 25 * distance;
  const lightness = 20 + 55 * density ** 0.9;
  return `hsl(${hue.toFixed(0)} ${saturation.toFixed(0)}% ${Math.min(92, lightness).toFixed(0)}%)`;
}

function ArtPreview() {
  const lines = ART.split('\n');
  const columns = Math.max(...lines.map((line) => line.length));
  const stops = ART_PALETTE.light.length - 1;

  return (
    <pre
      style={{
        margin: 0,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        fontSize: 10,
        lineHeight: '8px',
        whiteSpace: 'pre',
        background: '#0c0e14',
        color: '#d2a8ff',
        padding: 20,
        borderRadius: 10,
      }}
    >
      {lines.map((line, row) => (
        <div key={row}>
          {[...line].map((char, column) => {
            const level = toneIndex(char);
            if (level === null) return <span key={column}>{char}</span>;
            return (
              <span key={column} style={{ color: artColor(column, row, lines.length, columns, level / stops) }}>
                {char}
              </span>
            );
          })}
        </div>
      ))}
    </pre>
  );
}

export const Wordmark: Story = {
  render: () => <ArtPreview />,
};
