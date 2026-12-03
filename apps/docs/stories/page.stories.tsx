import { Page } from '@patricktabar/redrick-react/page';
import { Button } from '@patricktabar/redrick-react/button';
import { Status } from '@patricktabar/redrick-react/status';
import { Tile } from '@patricktabar/redrick-react/tile';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Page',
  component: Page.Root,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Deployments' } as never,
} satisfies Meta<typeof Page.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <Page.Root>
      <Page.Header
        breadcrumbs={<span>Projects / Apollo</span>}
        title='Deployments'
        description='Every build promoted to an environment, with its approvals and its rollback.'
        metadata={
          <>
            <Status tone='success'>Production healthy</Status>
            <Status size='sm' tone='neutral'>12 environments</Status>
          </>
        }
        actions={
          <>
            <Button emphasis='outline'>Settings</Button>
            <Button emphasis='solid'>New deployment</Button>
          </>
        }
      />
      <Page.Content layout='grid'>
        <Tile
          title='Apollo · production'
          description='Promoted 4 minutes ago by Ada Lovelace.'
          meta='v2.14.0'
        />
        <Tile
          title='Apollo · preview'
          description='Opened by a pull request, waiting for one approval.'
          meta='v2.15.0-rc.1'
        />
        <Tile
          title='Comet · staging'
          description='Rolled back after the smoke test failed.'
          meta='v2.13.2'
        />
      </Page.Content>
    </Page.Root>
  ),
};

/** `wide` lifts the ceiling for a board or a table. */
export const Wide: Story = {
  render: () => (
    <Page.Root width='wide'>
      <Page.Header
        title='Incident review'
        description='A wide page is for content measured in columns, not in words.'
      />
      <Page.Content layout='grid'>
        <Tile title='Detected' description='14:02 UTC, by the availability check.' />
        <Tile title='Mitigated' description='14:11 UTC, after a rollback to v2.13.2.' />
        <Tile title='Resolved' description='14:26 UTC, once the queue drained.' />
      </Page.Content>
    </Page.Root>
  ),
};
