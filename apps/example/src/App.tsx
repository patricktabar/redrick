import { useEffect, useMemo, useState } from 'react';
import { parseDate } from '@internationalized/date';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import { Button } from '@patricktabar/redrick-react/button';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { Form } from '@patricktabar/redrick-react/form';
import { Menu } from '@patricktabar/redrick-react/menu';
import { Meter } from '@patricktabar/redrick-react/meter';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Select } from '@patricktabar/redrick-react/select';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Table } from '@patricktabar/redrick-react/table';
import { Tabs } from '@patricktabar/redrick-react/tabs';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { Toast, ToastQueue, type ToastContent } from '@patricktabar/redrick-react/toast';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import { Heading, Text } from '@patricktabar/redrick-react/typography';
import { NewDeploymentDialog, type DeploymentRequest } from './NewDeploymentDialog.tsx';
import { Gallery } from './Gallery.tsx';
import { deployments, regions, statusTone } from './data.ts';

const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'deployments', label: 'Deployments', active: true },
  { id: 'activity', label: 'Activity' },
  { id: 'domains', label: 'Domains' },
  { id: 'settings', label: 'Settings' },
];

function SchemeSwitch({ scheme, onChange }: { scheme: string; onChange: (scheme: string) => void }) {
  return (
    <Switch
      isSelected={scheme === 'dark'}
      onChange={(selected) => onChange(selected ? 'dark' : 'light')}
      size='sm'
    >
      Dark scheme
    </Switch>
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
            Team plan, resets on 1 December
          </Text>
        </div>
        <div className='example-stat'>
          <Text
            size='label-md'
            tone='muted'
          >
            Median deploy time
          </Text>
          <Heading
            level={3}
            size='headline-md'
          >
            41s
          </Heading>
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
                      {deployment.id} · {deployment.branch} · {deployment.age} ago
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
                <Table.Cell>{deployment.author}</Table.Cell>
                <Table.Cell>
                  <Menu.Trigger>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      aria-label={`Actions for ${deployment.id}`}
                    >
                      ⋯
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

function SettingsPanel() {
  return (
    <Form.Root
      className='example-settings'
      onSubmit={(event) => {
        event.preventDefault();
        queue.add({ title: 'Project settings saved', tone: 'success' }, { timeout: 4000 });
      }}
    >
      <div className='example-form-grid'>
        <TextField.Root
          name='name'
          defaultValue='Apollo'
          isRequired
        >
          <TextField.Label>Project name</TextField.Label>
          <TextField.Control />
          <TextField.Description>Shown in the console and in deployment URLs.</TextField.Description>
        </TextField.Root>
        <Select.Root
          name='visibility'
          defaultSelectedKey='private'
        >
          <Select.Label>Visibility</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              <Select.Item id='private'>Private</Select.Item>
              <Select.Item id='team'>Team only</Select.Item>
              <Select.Item id='public'>Public</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <ComboBox.Root
          name='region'
          defaultSelectedKey={regions[0]}
        >
          <ComboBox.Label>Default region</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Input />
            <ComboBox.Toggle />
          </ComboBox.Group>
          <ComboBox.Popover>
            <ComboBox.List>
              {regions.map((region) => (
                <ComboBox.Item
                  key={region}
                  id={region}
                >
                  {region}
                </ComboBox.Item>
              ))}
            </ComboBox.List>
          </ComboBox.Popover>
        </ComboBox.Root>
        <DateField.Root
          name='freeze'
          defaultValue={parseDate('2026-12-20')}
        >
          <DateField.Label>Deploy freeze starts</DateField.Label>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        </DateField.Root>
      </div>
      <div className='example-switches'>
        <Switch defaultSelected>Auto-deploy on push to main</Switch>
        <Switch defaultSelected>Comment on pull requests with the preview URL</Switch>
        <Switch>Require approval before production deploys</Switch>
      </div>
      <Banner
        tone='danger'
        title='Danger zone'
        emphasis='outline'
      >
        Deleting Apollo removes every deployment, domain and environment variable. This cannot be undone.
      </Banner>
      <div className='example-inline'>
        <Dialog.Trigger>
          <Button
            emphasis='outline'
            tone='danger'
          >
            Delete project
          </Button>
          <Dialog.Overlay isDismissable>
            <Dialog.Panel role='alertdialog'>
              {({ close }) => (
                <>
                  <Dialog.Title>Delete Apollo?</Dialog.Title>
                  <Dialog.Description>8 deployments and 2 domains will be removed permanently.</Dialog.Description>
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
      </div>
      <Form.Actions>
        <Button type='submit'>Save changes</Button>
        <Button
          type='reset'
          emphasis='ghost'
        >
          Reset
        </Button>
      </Form.Actions>
    </Form.Root>
  );
}

export function App() {
  const [scheme, setScheme] = useState('light');
  const [view, setView] = useState<'console' | 'gallery'>('console');

  useEffect(() => {
    if (scheme === 'dark') document.documentElement.dataset.rdkTheme = 'redrick-dark';
    else delete document.documentElement.dataset.rdkTheme;
    document.documentElement.dataset.rdkScheme = scheme;
  }, [scheme]);

  const handleDeploy = (request: DeploymentRequest) =>
    queue.add({
      title: `Deployment queued · ${request.environment}`,
      description: `${request.branch} → ${request.region}`,
      tone: 'success',
    });

  return (
    <div className='example-shell'>
      <aside className='example-rail'>
        <div className='example-brand'>
          <span
            className='example-brand-mark'
            aria-hidden='true'
          >
            R
          </span>
          <div>
            <Text
              size='label-lg'
              as='strong'
            >
              Redrick Console
            </Text>
            <Text
              size='body-sm'
              tone='muted'
            >
              Personal workspace
            </Text>
          </div>
        </div>
        <ToggleButtonGroup
          selectionMode='single'
          aria-label='Preview surface'
          selectedKeys={[view]}
          onSelectionChange={(keys) => setView(([...keys][0] ?? 'console') as typeof view)}
        >
          <ToggleButton id='console'>Console</ToggleButton>
          <ToggleButton id='gallery'>Gallery</ToggleButton>
        </ToggleButtonGroup>
        <nav aria-label='Console'>
          <ul className='example-nav'>
            {NAV.map((item) => (
              <li key={item.id}>
                <a
                  href='#'
                  className='example-nav-item'
                  aria-current={item.active ? 'page' : undefined}
                  onClick={(event) => event.preventDefault()}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className='example-rail-footer'>
          <Meter
            label='Storage'
            value={62}
            showValue
            size='sm'
          />
          <SchemeSwitch
            scheme={scheme}
            onChange={setScheme}
          />
        </div>
      </aside>

      <div className='example-main'>
        <header className='example-topbar'>
          <SearchField
            aria-label='Search the console'
            placeholder='Search projects, deployments, domains'
            size='sm'
          />
          <div className='example-inline'>
            <Button
              emphasis='ghost'
              size='sm'
              onPress={() => queue.add({ title: 'Documentation opens in the docs app' })}
            >
              Docs
            </Button>
            <NewDeploymentDialog onDeploy={handleDeploy} />
          </div>
        </header>

        <main className='example-content'>
          {view === 'gallery' ? (
            <Gallery queue={queue} />
          ) : (
            <>
              <nav aria-label='Breadcrumb'>
                <Breadcrumbs.Root>
                  <Breadcrumbs.Item>
                    <Breadcrumbs.Link href='#'>Console</Breadcrumbs.Link>
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Item>
                    <Breadcrumbs.Link href='#'>Projects</Breadcrumbs.Link>
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Item>
                    <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
                  </Breadcrumbs.Item>
                </Breadcrumbs.Root>
              </nav>

              <div className='example-pagehead'>
                <div className='example-pagehead-title'>
                  <Heading level={1}>Apollo</Heading>
                  <TagGroup.Root aria-label='Project health'>
                    <TagGroup.List>
                      <TagGroup.Tag tone='success'>Healthy</TagGroup.Tag>
                      <TagGroup.Tag tone='neutral'>Team plan</TagGroup.Tag>
                    </TagGroup.List>
                  </TagGroup.Root>
                </div>
                <div className='example-inline'>
                  <Button
                    emphasis='outline'
                    onPress={() => queue.add({ title: 'Invite link copied', tone: 'success' })}
                  >
                    Invite
                  </Button>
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
                </div>
              </div>

              <Tabs.Root defaultSelectedKey='deployments'>
                <Tabs.List aria-label='Project sections'>
                  <Tabs.Tab id='deployments'>Deployments</Tabs.Tab>
                  <Tabs.Tab id='settings'>Settings</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel id='deployments'>
                  <DeploymentsPanel />
                </Tabs.Panel>
                <Tabs.Panel id='settings'>
                  <SettingsPanel />
                </Tabs.Panel>
              </Tabs.Root>
            </>
          )}
        </main>
      </div>
      <Toast queue={queue} />
    </div>
  );
}
