import { Button } from '@patricktabar/redrick-react/button';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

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

/** Glass over content: the page shows through as motion and colour, never as readable text. */
export const GlassBar: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh', overflow: 'hidden' }}>
      <div
        style={{
          display: 'grid',
          gridAutoRows: '1fr',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-400)',
          blockSize: '100vh',
        }}
      >
        {Array.from({ length: 9 }, (_, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0 var(--rdk-space-200)',
              borderRadius: 'var(--rdk-radius-sm)',
              background: index % 3 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
              color: 'var(--rdk-color-fg-muted)',
              fontFamily: 'var(--rdk-font-family-label-md)',
              fontSize: 'var(--rdk-font-size-label-md)',
            }}
          >
            Deployment {index + 1} · Apollo
          </div>
        ))}
      </div>
      <Toolbar.Root
        floating
        surface='glass'
        aria-label='Selection actions'
      >
        <span
          style={{
            padding: '0 var(--rdk-space-200)',
            color: 'var(--rdk-color-fg-muted)',
            fontFamily: 'var(--rdk-font-family-label-md)',
            fontSize: 'var(--rdk-font-size-label-md)',
          }}
        >
          3 selected
        </span>
        <Toolbar.Separator />
        <Button emphasis='ghost' size='sm'>Archive</Button>
        <Button emphasis='outline' size='sm'>Delete</Button>
      </Toolbar.Root>
    </div>
  ),
};

/** The toolbar of a quote screen: three actions and nothing that needs a tooltip to be understood. */
function ToolbarRealContent() {
  const copy = useRealCopy();
  return (
    <Toolbar.Root aria-label={copy.toolbar.label}>
      <Toolbar.Group>
        {copy.toolbar.actions.map((action) => (
          <Button
            key={action}
            emphasis='ghost'
          >
            {action}
          </Button>
        ))}
      </Toolbar.Group>
    </Toolbar.Root>
  );
}

export const RealContent: Story = { render: () => <ToolbarRealContent /> };
