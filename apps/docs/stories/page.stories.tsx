import { Menu } from '@patricktabar/redrick-react/menu';
import { Page } from '@patricktabar/redrick-react/page';
import { Button } from '@patricktabar/redrick-react/button';
import { Status } from '@patricktabar/redrick-react/status';
import { Tile } from '@patricktabar/redrick-react/tile';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Layout/Page',
  component: Page.Root,
  parameters: { layout: 'fullscreen' },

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

/** A quote page with the header, the states and the three tiles a person reads before signing. */
function PageRealContent() {
  const copy = useRealCopy();
  return (
    <Page.Root>
      <Page.Header
        breadcrumbs={<span>{copy.page.crumbs.join(' / ')}</span>}
        title={copy.page.title}
        description={copy.page.description}
        metadata={
          <>
            <Status tone='accent'>{copy.practice.state}</Status>
            <Status
              size='sm'
              tone='neutral'
            >
              {copy.project.deadline}
            </Status>
          </>
        }
        actions={<Button>{copy.actions.send}</Button>}
        overflowActions={
          <>
            <Menu.Item id='draft'>{copy.actions.saveDraft}</Menu.Item>
            <Menu.Item id='duplicate'>{copy.menu.items[1]?.label}</Menu.Item>
            <Menu.Separator />
            <Menu.Item
              id='delete'
              emphasis='danger'
            >
              {copy.actions.delete}
            </Menu.Item>
          </>
        }
      />
      <Page.Content layout='grid'>
        {copy.page.tiles.map((tile) => (
          <Tile
            key={tile.title}
            title={tile.title}
            description={tile.description}
            meta={tile.meta}
          />
        ))}
      </Page.Content>
    </Page.Root>
  );
}

export const RealContent: Story = { render: () => <PageRealContent /> };

/**
 * The eyebrow is the page's label — the section or the record type — and it is not a breadcrumb: a page can carry the
 * path it took and the name of what you are looking at. It rides the family's own support colour, so it belongs to the
 * palette without competing with the accent or borrowing a semantic tone.
 */
export const Eyebrow: Story = {
  render: () => (
    <Page.Root>
      <Page.Header
        breadcrumbs={<span>Progetti / Apollo</span>}
        eyebrow='Configurazioni'
        title='Impostazioni dell’account'
        description='Metodi di accesso, indirizzi di recupero e preferenze di notifica.'
        metadata={<Status tone='success'>Account in regola</Status>}
        actions={
          <>
            <Button>Impostazioni</Button>
            <Button variant='solid'>Nuovo deployment</Button>
          </>
        }
      />
      <Page.Content>
        <p>Il contenuto della pagina.</p>
      </Page.Content>
    </Page.Root>
  ),
};
