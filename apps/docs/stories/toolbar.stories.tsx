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
