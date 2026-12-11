import { Button } from '@patricktabar/redrick-react/button';
import { Sheet } from '@patricktabar/redrick-react/sheet';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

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

/** Glass over the page it slides across: the content behind stays visible as motion, not as text. */
export const Glass: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          style={{
            padding: 'var(--rdk-space-200)',
            borderRadius: 'var(--rdk-radius-sm)',
            background: index % 2 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
            color: 'var(--rdk-color-fg-muted)',
            fontFamily: 'var(--rdk-font-family-label-md)',
            fontSize: 'var(--rdk-font-size-label-md)',
          }}
        >
          Rollout step {index + 1} · waiting for approval
        </div>
      ))}
    <Sheet.Trigger>
      <Button emphasis='outline'>Open glass sheet</Button>
      <Sheet.Overlay>
        <Sheet.Panel surface='glass'>
          <Sheet.Header>
            <Sheet.Title>Environment variables</Sheet.Title>
            <Sheet.Description>Four secrets are inherited from the project.</Sheet.Description>
          </Sheet.Header>
          <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
            The panel is frosted, so the page behind it reads as colour and motion.
          </p>
        </Sheet.Panel>
      </Sheet.Overlay>
    </Sheet.Trigger>
    </div>
  ),
};

/** The filter sheet, open on mount: three real filters and the actions that close it. */
function SheetRealContent() {
  const copy = useRealCopy();
  return (
    <Sheet.Trigger defaultOpen>
      <Button>{copy.popover.title}</Button>
      <Sheet.Overlay
        isDismissable
        side='right'
      >
        <Sheet.Panel>
          {({ close }) => (
            <>
              <Sheet.Header>
                <Sheet.Title>{copy.popover.title}</Sheet.Title>
                <Sheet.Close
                  aria-label={copy.actions.cancel}
                  onPress={close}
                >
                  ×
                </Sheet.Close>
              </Sheet.Header>
              <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', alignContent: 'start' }}>
                {copy.popover.filters.map((filter, index) => (
                  <Checkbox
                    key={filter}
                    defaultSelected={index === 0}
                  >
                    {filter}
                  </Checkbox>
                ))}
              </div>
              <Sheet.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  {copy.actions.cancel}
                </Button>
                <Button onPress={close}>{copy.actions.detail}</Button>
              </Sheet.Footer>
            </>
          )}
        </Sheet.Panel>
      </Sheet.Overlay>
    </Sheet.Trigger>
  );
}

export const RealContent: Story = { render: () => <SheetRealContent /> };
