import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';
import { Button } from '@patricktabar/redrick-react/button';
import { Select } from '@patricktabar/redrick-react/select';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * The devtools window mounted for real. `force` because a built Storybook is a production bundle, and
 * `hideBanner` because the docs decorator already printed the watermark. The launcher sits in the corner of
 * the viewport; `Ctrl+Alt+Shift+D` toggles the panel. The toolbar's **Devtools** switch mounts the same window
 * around any other story.
 */
const meta = {
  title: 'Tools/RedrickDevTools',
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The panel open on load over a small form — hover a component to inspect it. */
export const Window: Story = {
  render: () => (
    <RedrickDevTools
      force
      defaultOpen
      hideBanner
    >
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start', maxWidth: 360 }}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
          The window is mounted around this content. Hover a component to highlight it, click to pin it, and
          press <kbd>Esc</kbd> to release. <kbd>Ctrl+Alt+Shift+D</kbd> toggles the panel.
        </p>
        <TextField.Root defaultValue='Tabarelli Studio'>
          <TextField.Label>Business name</TextField.Label>
          <TextField.Group>
            <TextField.Control />
          </TextField.Group>
        </TextField.Root>
        <Select.Root defaultSelectedKey='lombardia'>
          <Select.Label>Region</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              <Select.Item id='lombardia'>Lombardia</Select.Item>
              <Select.Item id='lazio'>Lazio</Select.Item>
              <Select.Item id='veneto'>Veneto</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <Button tone='accent'>Save changes</Button>
      </div>
    </RedrickDevTools>
  ),
};

/** The inspector over a form, with one inline-style override on the button. */
export const Inspecting: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <RedrickDevTools
      force
      defaultOpen
      hideBanner
    >
      <div style={{ padding: 48, display: 'grid', gap: 16, maxWidth: 420, justifyItems: 'start' }}>
        <TextField.Root defaultValue='Tabarelli Studio'>
          <TextField.Label>Business name</TextField.Label>
          <TextField.Group>
            <TextField.Control />
          </TextField.Group>
        </TextField.Root>
        <Select.Root defaultSelectedKey='lombardia'>
          <Select.Label>Region</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              <Select.Item id='lombardia'>Lombardia</Select.Item>
              <Select.Item id='lazio'>Lazio</Select.Item>
              <Select.Item id='veneto'>Veneto</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <Button tone='accent' style={{ color: '#1f4f8f' }}>
          Save changes
        </Button>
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
        Closed by default — click the disc in the corner, or press <kbd>Ctrl+Alt+Shift+D</kbd>.
      </p>
    </RedrickDevTools>
  ),
};
