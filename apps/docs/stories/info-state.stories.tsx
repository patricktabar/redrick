import { InfoState, INFO_STATE_SIZES, INFO_STATE_TONES } from '@patricktabar/redrick-react/info-state';
import { Button } from '@patricktabar/redrick-react/button';
import { IconInfo, IconSearch, IconAlert } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Feedback & status/InfoState',
  component: InfoState,
  argTypes: controls({
    tone: INFO_STATE_TONES,
    size: INFO_STATE_SIZES,
    icon: { type: 'ReactNode' },
    title: { type: 'ReactNode' },
    description: { type: 'ReactNode' },
    actions: {
      type: 'ReactNode',
      description: 'Buttons. One primary at most — a state offers the way out, not a menu.',
    },
  }),
} satisfies Meta<typeof InfoState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    icon: <IconSearch />,
    title: 'No deployments match',
    description: 'Try a different branch, or clear the filters to see everything in this project.',
    actions: (
      <>
        <Button emphasis='solid'>Clear filters</Button>
        <Button emphasis='ghost'>Read the deploy guide</Button>
      </>
    ),
  },
};

/** Empty is neutral; the icon is the only thing that says which kind of empty it is. */
export const Empty: Story = {
  args: {
    title: 'No projects yet',
    description: 'A project holds deployments, environments and their secrets.',
    actions: <Button emphasis='solid'>Create a project</Button>,
  },
};

export const ErrorState: Story = {
  args: {
    tone: 'danger',
    icon: <IconAlert />,
    title: 'The build could not start',
    description: 'The registry rejected the token. Rotate it in Settings → Access, then retry.',
    actions: (
      <>
        <Button emphasis='solid'>Retry</Button>
        <Button emphasis='outline'>Open settings</Button>
      </>
    ),
  },
};

export const Waiting: Story = {
  args: {
    tone: 'accent',
    icon: <IconInfo />,
    title: 'Waiting for a reviewer',
    description: 'Apollo · preview was opened 4 minutes ago and needs one approval.',
  },
};

export const Small: Story = {
  args: { size: 'sm', title: 'Nothing here', description: 'This panel fills in as the job runs.' },
};

/**
 * «Non ancora»: the state the job cycle needs — what will arrive, and what to do meanwhile. Dashed and
 * muted, never hidden: the copy is the point.
 */
export const NotYet: Story = {
  args: {
    tone: 'pending',
    title: 'Non ancora',
    description: 'La fattura arriva quando il cantiere è chiuso. Nel frattempo puoi allegare i rapportini.',
  },
};
