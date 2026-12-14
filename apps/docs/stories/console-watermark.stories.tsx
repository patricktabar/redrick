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
 * The art at console metrics, drawn twice: glyph density from the ramp, and colour per cell from a
 * nine-stop palette that runs warm to cool. This is the *web* rendering — spans cost nothing here, so
 * the colour can be per cell. The console cannot: the same drawing needs ~1,800 `%c` arguments and a
 * console stops formatting them long before that (see the note in `banner.ts`), which is why the banner
 * itself keeps one tint per line.
 */
const ART_TONES = ['#ff5f87', '#ff7a70', '#ffa657', '#ffd166', '#7ce38b', '#39c5cf', '#58a6ff', '#a5d6ff', '#d2a8ff'];

function ArtPreview() {
  return (
    <pre
      style={{
        margin: 0,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        fontSize: 7,
        lineHeight: '7px',
        fontWeight: 700,
        whiteSpace: 'pre',
        background: '#0d1117',
        color: '#d2a8ff',
        padding: 16,
        borderRadius: 10,
      }}
    >
      {ART.split('\n').map((line, row) => (
        <div key={row}>
          {[...line].map((char, column) => {
            const level = toneIndex(char);
            // Dense ink is the hot end: the palette runs coral → lavender the same way the glyphs run
            // @ → ., so the body reads warm and the thin edges cool, as in the engraving.
            const tone =
              level === null
                ? undefined
                : ART_TONES[ART_TONES.length - 1 - Math.round((level / (ART_PALETTE.light.length - 1)) * (ART_TONES.length - 1))];
            return (
              <span key={column} style={{ color: tone }}>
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
