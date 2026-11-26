import { Button } from '@patricktabar/redrick-react/button';
import { Sheet } from '@patricktabar/redrick-react/sheet';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Sheet', component: Sheet.Panel } satisfies Meta<typeof Sheet.Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Sheet.Trigger>
      <Button>Open filters</Button>
      <Sheet.Overlay
        isDismissable
        side='right'
      >
        <Sheet.Panel>
          {({ close }) => (
            <>
              <Sheet.Header>
                <Sheet.Title>Filters</Sheet.Title>
                <Sheet.Close
                  aria-label='Close'
                  onPress={close}
                >
                  ×
                </Sheet.Close>
              </Sheet.Header>
              <div style={{ display: 'grid', gap: 10 }}>
                <Checkbox defaultSelected>Only unread</Checkbox>
                <Checkbox>Assigned to me</Checkbox>
              </div>
              <Sheet.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  Cancel
                </Button>
                <Button onPress={close}>Apply</Button>
              </Sheet.Footer>
            </>
          )}
        </Sheet.Panel>
      </Sheet.Overlay>
    </Sheet.Trigger>
  ),
};

export const Bottom: Story = {
  render: () => (
    <Sheet.Trigger>
      <Button>Share</Button>
      <Sheet.Overlay
        isDismissable
        side='bottom'
      >
        <Sheet.Panel>
          {({ close }) => (
            <>
              <Sheet.Header>
                <Sheet.Title>Share project</Sheet.Title>
                <Sheet.Close
                  aria-label='Close'
                  onPress={close}
                >
                  ×
                </Sheet.Close>
              </Sheet.Header>
              <Sheet.Description>Anyone with the link can view.</Sheet.Description>
            </>
          )}
        </Sheet.Panel>
      </Sheet.Overlay>
    </Sheet.Trigger>
  ),
};
