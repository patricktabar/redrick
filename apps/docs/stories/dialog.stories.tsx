import { Button } from '@patricktabar/redrick-react/button';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Dialog', component: Dialog.Panel } satisfies Meta<typeof Dialog.Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Dialog.Trigger>
      <Button>Rename project</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel>
          {({ close }) => (
            <>
              <Dialog.Title>Rename project</Dialog.Title>
              <Dialog.Description>Only the display name changes.</Dialog.Description>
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
      <Dialog.Overlay
        isDismissable
        role='alertdialog'
      >
        <Dialog.Panel>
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
