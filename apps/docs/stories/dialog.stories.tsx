import { Button } from '@patricktabar/redrick-react/button';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/Dialog', component: Dialog.Panel } satisfies Meta<typeof Dialog.Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Dialog.Trigger>
      <Button>Rename project</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel dividers>
          {({ close }) => (
            <>
              <Dialog.Header>
                <Dialog.Title>Rename project</Dialog.Title>
                <Dialog.Description>Only the display name changes.</Dialog.Description>
              </Dialog.Header>
              <TextField.Root defaultValue='Apollo'>
                <TextField.Label>Project name</TextField.Label>
                <TextField.Control />
              </TextField.Root>
              <Dialog.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  Cancel
                </Button>
                <Button onPress={close}>Save</Button>
              </Dialog.Footer>
            </>
          )}
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  ),
};

export const Destructive: Story = {
  render: () => (
    <Dialog.Trigger>
      <Button tone='danger'>Delete project</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel role='alertdialog'>
          {({ close }) => (
            <>
              <Dialog.Title>Delete project?</Dialog.Title>
              <Dialog.Description>This removes 12 invoices permanently.</Dialog.Description>
              <Dialog.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  Keep it
                </Button>
                <Button
                  tone='danger'
                  onPress={close}
                >
                  Delete
                </Button>
              </Dialog.Footer>
            </>
          )}
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  ),
};

/** The same dialog on each scrim: flat tint, vertical blend, and frosted glass. */
export const Scrims: Story = {
  render: () => {
    const scrims = ['flat', 'blend', 'glass'] as const;
    return (
      <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', flexWrap: 'wrap' }}>
        {scrims.map((shade) => (
          <Dialog.Trigger key={shade}>
            <Button emphasis='outline'>{shade}</Button>
            <Dialog.Overlay
              isDismissable
              shade={shade}
            >
              <Dialog.Panel dividers>
                {({ close }) => (
                  <>
                    <Dialog.Header>
                      <Dialog.Title>Rename project</Dialog.Title>
                      <Dialog.Description>Scrim: {shade}.</Dialog.Description>
                    </Dialog.Header>
                    <TextField.Root defaultValue='Apollo'>
                      <TextField.Label>Project name</TextField.Label>
                      <TextField.Control />
                    </TextField.Root>
                    <Dialog.Footer>
                      <Button
                        emphasis='ghost'
                        onPress={close}
                      >
                        Cancel
                      </Button>
                      <Button onPress={close}>Save</Button>
                    </Dialog.Footer>
                  </>
                )}
              </Dialog.Panel>
            </Dialog.Overlay>
          </Dialog.Trigger>
        ))}
      </div>
    );
  },
};

/** A glass panel over a blended scrim: the heaviest treatment the system allows. */
export const GlassPanel: Story = {
  render: () => (
    <div
      style={{
        padding: 'var(--rdk-space-600)',
        borderRadius: 'var(--rdk-radius-surface)',
        background:
          'linear-gradient(135deg, var(--rdk-color-accent-4), transparent 60%), repeating-linear-gradient(90deg, var(--rdk-color-neutral-3) 0 12px, transparent 12px 24px)',
      }}
    >
      <Dialog.Trigger>
      <Button emphasis='soft'>Glass dialog</Button>
      <Dialog.Overlay
        isDismissable
        shade='glass'
      >
        <Dialog.Panel
          dividers
          glass
        >
          {({ close }) => (
            <>
              <Dialog.Header>
                <Dialog.Title>Invite a teammate</Dialog.Title>
                <Dialog.Description>They get read access to every environment until you say otherwise.</Dialog.Description>
              </Dialog.Header>
              <TextField.Root defaultValue='ada@example.com'>
                <TextField.Label>Email</TextField.Label>
                <TextField.Control />
              </TextField.Root>
              <Dialog.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  Cancel
                </Button>
                <Button onPress={close}>Send invite</Button>
              </Dialog.Footer>
            </>
          )}
        </Dialog.Panel>
      </Dialog.Overlay>
      </Dialog.Trigger>
    </div>
  ),
};

const sizes = [
  {
    size: 'sm',
    label: 'Delete a project',
    body: 'This removes the project and its deployments. It cannot be undone.',
  },
  {
    size: 'md',
    label: 'Rename project',
    body: 'The name appears in the sidebar and in every URL that points at this project.',
  },
  {
    size: 'lg',
    label: 'Invite teammates',
    body: 'Invitees get an email with a link that expires in seven days. You can revoke it from the members page.',
  },
  {
    size: 'xl',
    label: 'Edit deployment',
    body: 'Environment variables are applied on the next deploy. Secrets are write-only: the value you see is a placeholder, and leaving it untouched keeps the stored one.',
  },
] as const;

/** The width follows the job, not the mood: a confirmation does not open at 800px. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', flexWrap: 'wrap' }}>
      {sizes.map((entry) => (
        <Dialog.Trigger key={entry.size}>
          <Button emphasis='outline'>{entry.label}</Button>
          <Dialog.Overlay isDismissable>
            <Dialog.Panel
              size={entry.size}
              dividers
            >
              <Dialog.Header>
                <Dialog.Title>{entry.label}</Dialog.Title>
              </Dialog.Header>
              <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>{entry.body}</p>
              <Dialog.Footer>
                <Dialog.Close>Cancel</Dialog.Close>
                <Button emphasis='solid'>Continue</Button>
              </Dialog.Footer>
            </Dialog.Panel>
          </Dialog.Overlay>
        </Dialog.Trigger>
      ))}
    </div>
  ),
};

/** The default: an X in the corner, reachable first by Tab and last by eye. */
export const CornerClose: Story = {
  render: () => (
    <Dialog.Trigger>
      <Button>Open with corner close</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel>
          <Dialog.Header>
            <Dialog.Title>Duplicate project</Dialog.Title>
            <Dialog.Description>The copy starts empty: environments and secrets are not duplicated.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Button emphasis='solid'>Duplicate</Button>
          </Dialog.Footer>
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  ),
};

/** No corner X, because the footer already says Cancel — `hideCloseButton` is the prop. */
export const NoCornerClose: Story = {
  render: () => (
    <Dialog.Trigger>
      <Button emphasis='outline'>Open without corner close</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel hideCloseButton>
          <Dialog.Header>
            <Dialog.Title>Archive project</Dialog.Title>
            <Dialog.Description>Archived projects are read-only. You can restore one for 30 days.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
            <Button emphasis='solid'>Archive</Button>
          </Dialog.Footer>
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  ),
};

/**
 * The dialog opens on mount: a screenshot pass cannot click, and the confirmation is the part worth seeing.
 */
function DialogRealContent() {
  const copy = useRealCopy();
  return (
    <Dialog.Trigger defaultOpen>
      <Button
        emphasis='outline'
        tone='danger'
      >
        {copy.actions.delete}
      </Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel role='alertdialog'>
          {({ close }) => (
            <>
              <Dialog.Header>
                <Dialog.Title>{copy.dialog.title}</Dialog.Title>
                <Dialog.Description>{copy.dialog.body}</Dialog.Description>
              </Dialog.Header>
              <Dialog.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  {copy.dialog.cancel}
                </Button>
                <Button
                  tone='danger'
                  onPress={close}
                >
                  {copy.dialog.confirm}
                </Button>
              </Dialog.Footer>
            </>
          )}
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  );
}

export const RealContent: Story = { render: () => <DialogRealContent /> };
