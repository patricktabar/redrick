import { useMemo, useState } from 'react';
import { Button } from '@patricktabar/redrick-react/button';
import { Menu } from '@patricktabar/redrick-react/menu';
import { Meter } from '@patricktabar/redrick-react/meter';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Table } from '@patricktabar/redrick-react/table';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import { Text } from '@patricktabar/redrick-react/typography';
import { MoreHorizontal } from 'lucide-react';
import { PageHead } from '../PageHead.tsx';
import { Avatar } from '../Avatar.tsx';
import { byName } from '../people.ts';
import { queue } from '../queue.ts';
import { deployments, statusTone } from '../data.ts';

export function DeploymentsPage() {
  return (
    <>
      <PageHead
        section='Deployments'
        title='Deployments'
        tags={
          <TagGroup.Root aria-label='Project health'>
            <TagGroup.List>
              <TagGroup.Tag tone='success'>Healthy</TagGroup.Tag>
              <TagGroup.Tag tone='neutral'>Team plan</TagGroup.Tag>
            </TagGroup.List>
          </TagGroup.Root>
        }
        actions={
          <Menu.Trigger>
            <Button emphasis='outline'>More</Button>
            <Menu.Popover>
              <Menu.Root aria-label='Project actions'>
                <Menu.Item id='rename'>Rename project</Menu.Item>
                <Menu.Item id='duplicate'>Duplicate settings</Menu.Item>
                <Menu.Item id='transfer'>Transfer workspace</Menu.Item>
                <Menu.Separator />
                <Menu.Item id='archive'>Archive</Menu.Item>
              </Menu.Root>
            </Menu.Popover>
          </Menu.Trigger>
        }
      />
      <DeploymentsPanel />
    </>
  );
}

function DeploymentsPanel() {
  const [query, setQuery] = useState('');
  const [environment, setEnvironment] = useState<'all' | 'production' | 'preview'>('all');

  const rows = useMemo(
    () =>
      deployments.filter((deployment) => {
        const matchesEnvironment = environment === 'all' || deployment.environment === environment;
        const needle = query.trim().toLowerCase();
        const matchesQuery =
          !needle ||
          deployment.message.toLowerCase().includes(needle) ||
          deployment.id.toLowerCase().includes(needle) ||
          deployment.author.toLowerCase().includes(needle);
        return matchesEnvironment && matchesQuery;
      }),
    [query, environment],
  );

  return (
    <>
      <div className='example-stats'>
        <div className='example-stat'>
          <ProgressBar
            label='Successful deploys'
            value={98}
            showValue
            tone='success'
          />
          <Text
            size='body-sm'
            tone='muted'
          >
            184 of 187 over the last 30 days
          </Text>
        </div>
        <div className='example-stat'>
          <Meter
            label='Build minutes'
            value={312}
            maxValue={500}
            showValue
          />
          <Text
            size='body-sm'
            tone='muted'
          >
            312 of 500 minutes · resets 1 December
          </Text>
        </div>
        <div className='example-stat'>
          <Text
            size='label-md'
            tone='muted'
          >
            Median deploy time
          </Text>
          <Text
            size='headline-md'
            family='sans'
            numeric
          >
            41s
          </Text>
          <Text
            size='body-sm'
            tone='muted'
          >
            6s faster than last week
          </Text>
        </div>
      </div>

      <Toolbar.Root
        aria-label='Deployment filters'
        className='example-filters'
      >
        <Toolbar.Group>
          <SearchField
            aria-label='Filter deployments'
            placeholder='Commit, id or author'
            size='sm'
            value={query}
            onChange={setQuery}
          />
        </Toolbar.Group>
        <Toolbar.Separator />
        <Toolbar.Group>
          <ToggleButtonGroup
            selectionMode='single'
            aria-label='Environment'
            selectedKeys={[environment]}
            onSelectionChange={(keys) => setEnvironment(([...keys][0] ?? 'all') as typeof environment)}
          >
            <ToggleButton id='all'>All</ToggleButton>
            <ToggleButton id='production'>Production</ToggleButton>
            <ToggleButton id='preview'>Preview</ToggleButton>
          </ToggleButtonGroup>
        </Toolbar.Group>
        <Toolbar.Separator />
        <Toolbar.Group>
          <Button
            emphasis='ghost'
            size='sm'
            onPress={() => queue.add({ title: 'Column editor', description: 'Not wired in this example.' })}
          >
            Columns
          </Button>
        </Toolbar.Group>
      </Toolbar.Root>

      <div className='example-table-scroll'>
        <Table.Root
          aria-label='Deployments'
          className='example-table'
        >
          <Table.Header>
            <Table.Column isRowHeader>Deployment</Table.Column>
            <Table.Column>Environment</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column>Duration</Table.Column>
            <Table.Column>Author</Table.Column>
            <Table.Column aria-label='Actions' />
          </Table.Header>
          <Table.Body
            renderEmptyState={() => (
              <div className='example-empty'>
                <Text tone='muted'>No deployments match this filter.</Text>
              </div>
            )}
          >
            {rows.map((deployment) => (
              <Table.Row
                key={deployment.id}
                id={deployment.id}
              >
                <Table.Cell>
                  <div className='example-deploy'>
                    <Text
                      size='label-md'
                      as='strong'
                    >
                      {deployment.message}
                    </Text>
                    <Text
                      size='body-sm'
                      tone='muted'
                    >
                      <Text
                        size='body-sm'
                        tone='muted'
                        family='mono'
                      >
                        {deployment.id}
                      </Text>
                      <Text
                        size='body-sm'
                        tone='muted'
                      >
                        {deployment.branch} · {deployment.age} ago
                      </Text>
                    </Text>
                  </div>
                </Table.Cell>
                <Table.Cell>{deployment.environment}</Table.Cell>
                <Table.Cell>
                  <TagGroup.Root aria-label={`Status of ${deployment.id}`}>
                    <TagGroup.List>
                      <TagGroup.Tag tone={statusTone(deployment.status)}>{deployment.status}</TagGroup.Tag>
                    </TagGroup.List>
                  </TagGroup.Root>
                </Table.Cell>
                <Table.Cell>
                  <Text numeric>{deployment.duration}</Text>
                </Table.Cell>
                <Table.Cell>
                  <span className='example-inline'>
                    <Avatar
                      person={byName(deployment.author)}
                      size='sm'
                    />
                    {deployment.author}
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <Menu.Trigger>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      aria-label={`Actions for ${deployment.id}`}
                    >
                      <MoreHorizontal className='rdk-icon' />
                    </Button>
                    <Menu.Popover>
                      <Menu.Root
                        aria-label={`Deployment actions`}
                        onAction={(key) =>
                          queue.add({
                            title: `${String(key)} · ${deployment.id}`,
                            description: deployment.message,
                            tone: key === 'delete' ? 'danger' : 'neutral',
                          })
                        }
                      >
                        <Menu.Item id='Redeploy'>Redeploy</Menu.Item>
                        <Menu.Item id='Copy URL'>Copy URL</Menu.Item>
                        <Menu.Item id='Inspect'>Inspect build logs</Menu.Item>
                        <Menu.Separator />
                        <Menu.Item id='delete'>Delete</Menu.Item>
                      </Menu.Root>
                    </Menu.Popover>
                  </Menu.Trigger>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </div>
      <div className='example-table-footer'>
        <Text
          size='body-sm'
          tone='muted'
        >
          Showing {rows.length} of {deployments.length} deployments
        </Text>
        <div className='example-inline'>
          <Button
            emphasis='outline'
            size='sm'
            isDisabled
          >
            Previous
          </Button>
          <Button
            emphasis='outline'
            size='sm'
            isDisabled
          >
            Next
          </Button>
        </div>
      </div>
    </>
  );
}
