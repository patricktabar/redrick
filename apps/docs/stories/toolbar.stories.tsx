import { Button } from '@patricktabar/redrick-react/button';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Toolbar', component: Toolbar.Root } satisfies Meta<typeof Toolbar.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Toolbar.Root aria-label='Editor'>
      <Toolbar.Group>
        <Button emphasis='ghost'>Undo</Button>
        <Button emphasis='ghost'>Redo</Button>
      </Toolbar.Group>
      <Toolbar.Separator />
      <Toolbar.Group>
        <ToggleButtonGroup
          selectionMode='single'
          aria-label='Align'
        >
          <ToggleButton id='left'>Left</ToggleButton>
          <ToggleButton id='center'>Center</ToggleButton>
        </ToggleButtonGroup>
      </Toolbar.Group>
    </Toolbar.Root>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Toolbar.Root
      aria-label='Tools'
      orientation='vertical'
      style={{ width: 'fit-content' }}
    >
      <Button emphasis='ghost'>A</Button>
      <Button emphasis='ghost'>B</Button>
      <Toolbar.Separator />
      <Button emphasis='ghost'>C</Button>
    </Toolbar.Root>
  ),
};

/** The floating bar takes the system's `radius-lg` by default: it is a surface, like a card. */
export const Floating: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Toolbar.Root
      floating
      aria-label='Selection actions'
    >
      <span
        style={{
          padding: '0 var(--rdk-space-200)',
          color: 'var(--rdk-color-fg-muted)',
          fontFamily: 'var(--rdk-font-family-label-md)',
          fontSize: 'var(--rdk-font-size-label-md)',
          whiteSpace: 'nowrap',
        }}
      >
        3 selected
      </span>
      <Toolbar.Separator />
      <Button emphasis='ghost' size='sm'>Archive</Button>
      <Button emphasis='ghost' size='sm'>Tag</Button>
      <Button emphasis='outline' size='sm'>Delete</Button>
    </Toolbar.Root>
  ),
};

/** `shape='pill'` for two or three short actions — the fully round staging we use for filters. */
export const PillBar: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Toolbar.Root
      floating
      shape='pill'
      aria-label='Selection actions'
    >
      <Button emphasis='ghost' size='sm'>Tag</Button>
      <Button emphasis='ghost' size='sm'>Archive</Button>
      <Button emphasis='outline' size='sm'>Delete</Button>
    </Toolbar.Root>
  ),
};
