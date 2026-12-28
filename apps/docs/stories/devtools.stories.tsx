import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * The devtools window mounted for real. `force` because a built Storybook is a production bundle, and
 * `hideBanner` because the docs decorator already printed the watermark. The launcher sits in the corner of
 * the viewport; `Ctrl+Shift+D` toggles the panel. The toolbar's **Devtools** switch mounts the same window
 * around any other story.
 */
const meta = {
  title: 'Tools/RedrickDevTools',
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The panel open on load — the shell as it stands: identity tile, segmented tabs, panes. */
export const Window: Story = {
  render: () => (
    <RedrickDevTools
      force
      defaultOpen
      hideBanner
    >
      <div style={{ display: 'grid', gap: 12, justifyItems: 'start', maxWidth: 320 }}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
          The window is mounted around this content. <kbd>Ctrl+Shift+D</kbd> toggles the panel; the launcher
          returns when it closes.
        </p>
        <Button tone='accent'>Save</Button>
      </div>
    </RedrickDevTools>
  ),
};

/** Closed: only the glass launcher disc in the corner, the octopus head as the mark. */
export const Launcher: Story = {
  render: () => (
    <RedrickDevTools
      force
      hideBanner
    >
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, maxWidth: 320 }}>
        Closed by default — click the disc in the bottom-right corner, or press <kbd>Ctrl+Shift+D</kbd>.
      </p>
    </RedrickDevTools>
  ),
};
