import type { Meta, StoryObj } from '@storybook/react';
import { ACTION_OVERLAY_SHAPES, ActionOverlay } from '@patricktabar/redrick-react/action-overlay';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { Attachment } from '@patricktabar/redrick-react/attachment';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Button } from '@patricktabar/redrick-react/button';
import { Card } from '@patricktabar/redrick-react/card';
import { IconEdit, IconMore, IconTrash } from '@patricktabar/redrick-react/icons';
import { Tile } from '@patricktabar/redrick-react/tile';

const meta = {
  title: 'Content/ActionOverlay',
  component: ActionOverlay.Root,
  args: { shape: 'rounded', transparent: false, focusable: true },
  argTypes: {
    shape: { control: 'inline-radio', options: ACTION_OVERLAY_SHAPES },
    transparent: { control: 'boolean' },
    focusable: { control: 'boolean' },
  },
} satisfies Meta<typeof ActionOverlay.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

function Actions({ label = 'Media actions' }: { label?: string }) {
  return (
    <ActionOverlay.Actions label={label}>
      <ActionButton
        label='Edit'
        icon={<IconEdit />}
        size='sm'
        emphasis='outline'
      />
      <ActionButton
        label='Delete'
        icon={<IconTrash />}
        size='sm'
        emphasis='outline'
        tone='danger'
      />
      <ActionButton
        label='More actions'
        icon={<IconMore />}
        size='sm'
        emphasis='outline'
      />
    </ActionOverlay.Actions>
  );
}

function Cover({ rounded = true }: { rounded?: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        inlineSize: 320,
        blockSize: 200,
        borderRadius: rounded ? 'var(--rdk-radius-surface)' : 0,
        overflow: 'hidden',
      }}
    >
      <img
        src='./img/card-1.png'
        alt='Release cover'
        style={{ inlineSize: '100%', blockSize: '100%', objectFit: 'cover', display: 'block' }}
      />
    </div>
  );
}

export const Playground: Story = {
  render: (args) => (
    <div style={{ inlineSize: 320 }}>
      <ActionOverlay.Root
        {...args}
        style={{ inlineSize: '100%' }}
      >
        <Cover />
        <Actions />
      </ActionOverlay.Root>
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', alignItems: 'center' }}>
      {ACTION_OVERLAY_SHAPES.map((shape) => (
        <ActionOverlay.Root
          key={shape}
          shape={shape}
        >
          <div
            style={{
              inlineSize: 160,
              blockSize: 120,
              background: 'var(--rdk-color-bg-sunken)',
              border: '1px solid var(--rdk-color-border-subtle)',
            }}
          >
            <img
              src='./img/card-2.png'
              alt={`${shape} media`}
              style={{ inlineSize: '100%', blockSize: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <Actions label={`${shape} actions`} />
        </ActionOverlay.Root>
      ))}
    </div>
  ),
};

export const Transparent: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', alignItems: 'center' }}>
      <div style={{ inlineSize: 280 }}>
        <ActionOverlay.Root
          shape='rounded'
          style={{ inlineSize: '100%' }}
        >
          <Cover />
          <Actions />
        </ActionOverlay.Root>
      </div>
      <div style={{ inlineSize: 280 }}>
        <ActionOverlay.Root
          shape='rounded'
          transparent
          style={{ inlineSize: '100%' }}
        >
          <Cover />
          <Actions />
        </ActionOverlay.Root>
      </div>
    </div>
  ),
};

export const Targets: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', inlineSize: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-300)' }}>
        <ActionOverlay.Root shape='pill'>
          <Avatar.Root size='xl'>
            <Avatar.Image
              src='https://i.pravatar.cc/96?img=15'
              alt='Ada Lovelace'
            />
            <Avatar.Fallback>AL</Avatar.Fallback>
          </Avatar.Root>
          <ActionOverlay.Actions label='Avatar actions'>
            <ActionButton
              label='Edit avatar'
              icon={<IconEdit />}
              size='xs'
              emphasis='outline'
            />
          </ActionOverlay.Actions>
        </ActionOverlay.Root>
        <span style={{ color: 'var(--rdk-color-fg-muted)' }}>Avatar · shape pill, focusable on</span>
      </div>

      <ActionOverlay.Root
        focusable={false}
        style={{ inlineSize: '100%' }}
      >
        <Tile
          href='#apollo'
          title='Apollo · production'
          description='Promoted 4 minutes ago by Ada Lovelace.'
          meta='v2.14.0'
        />
        <Actions label='Tile actions' />
      </ActionOverlay.Root>

      <ActionOverlay.Root
        focusable={false}
        style={{ inlineSize: '100%' }}
      >
        <Card>
          <Card.Media aspect='16/9'>
            <img
              src='./img/card-3.png'
              alt=''
            />
          </Card.Media>
          <Card.Header
            eyebrow='Deployments'
            title='Production'
            description='Three regions, one config.'
          />
          <Card.Body>A card keeps its footer action as the second path to the same operation.</Card.Body>
          <Card.Footer>
            <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
              Updated 14m ago
            </span>
            <Button
              size='sm'
              emphasis='ghost'
            >
              Open
            </Button>
          </Card.Footer>
        </Card>
        <Actions label='Card actions' />
      </ActionOverlay.Root>

      <ActionOverlay.Root style={{ justifySelf: 'start' }}>
        <Attachment
          name='research-summary.pdf'
          meta='PDF · 2.4 MB'
          onRemove={() => undefined}
        />
        <ActionOverlay.Actions label='Attachment actions'>
          <ActionButton
            label='Edit attachment'
            icon={<IconEdit />}
            size='xs'
            emphasis='outline'
          />
        </ActionOverlay.Actions>
      </ActionOverlay.Root>
    </div>
  ),
};
