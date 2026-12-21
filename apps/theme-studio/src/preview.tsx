import { useMemo, useState } from 'react';
import { contrastRatio } from '@patricktabar/redrick-themes';
import { ChevronRight } from 'lucide-react';
import { LineChart } from '@patricktabar/redrick-react-charts';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import { Button } from '@patricktabar/redrick-react/button';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { MetricsCard } from '@patricktabar/redrick-react/metrics-card';
import { Page } from '@patricktabar/redrick-react/page';
import { SegmentedControl } from '@patricktabar/redrick-react/segmented-control';
import { Select } from '@patricktabar/redrick-react/select';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Status } from '@patricktabar/redrick-react/status';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Table } from '@patricktabar/redrick-react/table';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { Text } from '@patricktabar/redrick-react/typography';
import { studioToasts as toasts } from './toasts.ts';
import type { StudioState } from './theme.ts';

// ── data ─────────────────────────────────────────────────────────────────────────────────────────
const monthly = [
  { month: 'Jun', revenue: 18200, costs: 9100 },
  { month: 'Jul', revenue: 21400, costs: 9800 },
  { month: 'Aug', revenue: 19800, costs: 10400 },
  { month: 'Sep', revenue: 24100, costs: 11200 },
  { month: 'Oct', revenue: 27600, costs: 12100 },
  { month: 'Nov', revenue: 31200, costs: 13400 },
];

const money = (value: number) => `$${value.toLocaleString('en-US')}`;

type Tone = 'success' | 'danger' | 'accent' | 'neutral';

interface Deployment {
  id: string;
  name: string;
  environment: string;
  status: 'Ready' | 'Building' | 'Failed' | 'Queued';
  branch: string;
  owner: { name: string; initials: string };
  build: string;
  deployed: string;
}

const deployments: Deployment[] = [
  {
    id: 'd0',
    name: 'Apollo',
    environment: 'production',
    status: 'Ready',
    branch: 'main',
    owner: { name: 'Ada Lovelace', initials: 'AL' },
    build: '12s',
    deployed: '4m ago',
  },
  {
    id: 'd1',
    name: 'Apollo',
    environment: 'preview',
    status: 'Building',
    branch: 'feat/radius',
    owner: { name: 'Grace Hopper', initials: 'GH' },
    build: '18s',
    deployed: '12m ago',
  },
  {
    id: 'd2',
    name: 'Comet',
    environment: 'staging',
    status: 'Failed',
    branch: 'fix/checkout',
    owner: { name: 'Emily Adams', initials: 'EA' },
    build: '9s',
    deployed: '1h ago',
  },
  {
    id: 'd3',
    name: 'Docs',
    environment: 'production',
    status: 'Ready',
    branch: 'docs/stories',
    owner: { name: 'Danilo Ferreira', initials: 'DF' },
    build: '24s',
    deployed: '3h ago',
  },
  {
    id: 'd4',
    name: 'Atlas',
    environment: 'production',
    status: 'Queued',
    branch: 'main',
    owner: { name: 'Linus Park', initials: 'LP' },
    build: '—',
    deployed: 'queued',
  },
];

const toneFor = (status: Deployment['status']): Tone =>
  status === 'Ready' ? 'success' : status === 'Failed' ? 'danger' : status === 'Building' ? 'accent' : 'neutral';

// ── the sample page ─────────────────────────────────────────────────────────────────────────────
/** The console with its data still arriving: the metric row and the table it is built around. */
function ConsoleSkeleton() {
  return (
    <>
      <div className='preview-kpis'>
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className='preview-panel'
          >
            <Skeleton width='55%' height='12px' />
            <Skeleton width='38%' height='30px' />
            <Skeleton width='45%' height='12px' />
          </div>
        ))}
      </div>

      <div className='preview-panel'>
        <Skeleton width='26%' height='14px' />
        <Skeleton lines={6} />
      </div>
    </>
  );
}

/**
 * The preview is a product page, not a component gallery: every knob in the inspector has to be
 * judged on the kind of screen the tokens were made for. The gallery is still there, one tab over,
 * for when a specific component is the question.
 */
export function PagePreview({ loading = false }: { loading?: boolean }) {
  const [range, setRange] = useState<string>('30d');

  return (
    <div className='preview'>
      <Page.Root>
        <Page.Header
          breadcrumbs={
            <Breadcrumbs.Root>
              <Breadcrumbs.Item>
                <Breadcrumbs.Link href='#'>Console</Breadcrumbs.Link>
                <ChevronRight
                  size={12}
                  aria-hidden='true'
                />
              </Breadcrumbs.Item>
              <Breadcrumbs.Item>
                <Breadcrumbs.Link>Apollo</Breadcrumbs.Link>
              </Breadcrumbs.Item>
            </Breadcrumbs.Root>
          }
          title='Apollo'
          eyebrow='Operations'
          description='Deployment health for the console, with the approvals and the audit trail that go with it.'
          metadata={
            <TagGroup.Root aria-label='Project health'>
              <TagGroup.List>
                <TagGroup.Tag tone='success'>Healthy</TagGroup.Tag>
                <TagGroup.Tag tone='neutral'>Team plan</TagGroup.Tag>
              </TagGroup.List>
            </TagGroup.Root>
          }
          actions={
            <>
              <Button emphasis='outline'>Invite</Button>
              <Button
                isPending={loading}
                onPress={() =>
                  toasts.add({ title: 'Deployment queued', description: 'apl-9c1e4 · main', tone: 'success' })
                }
              >
                New deployment
              </Button>
            </>
          }
        />

        <Page.Content aria-busy={loading || undefined}>
          {loading ? (
            <ConsoleSkeleton />
          ) : (
            <>
          <div className='preview-kpis'>
            <MetricsCard
              label='Successful deploys'
              value='98'
              unit='%'
              delta={{ value: '+2.4%', tone: 'success', direction: 'up' }}
              comparison='184 of 187, last 30 days'
            />
            <MetricsCard
              label='Build minutes'
              value='312'
              delta={{ value: '+41', tone: 'warning', direction: 'up' }}
              comparison='of 500 in the plan'
            />
            <MetricsCard
              label='Median deploy time'
              value='41'
              unit='s'
              delta={{ value: '6s', tone: 'success', direction: 'down' }}
              comparison='vs. last week'
            />
          </div>

          <div className='preview-split'>
            <section className='preview-panel'>
              <LineChart
                title='Revenue vs costs'
                description='Last six months, in USD'
                data={monthly}
                series={[
                  { key: 'revenue', label: 'Revenue', format: money },
                  { key: 'costs', label: 'Costs', format: money },
                ]}
                xKey='month'
                xLabel='Month'
              />
            </section>

            <section className='preview-panel'>
              <header className='preview-panel-head'>
                <Text
                  size='title-sm'
                  as='strong'
                >
                  Release settings
                </Text>
                <Badge
                  tone='accent'
                  size='2xs'
                >
                  live
                </Badge>
              </header>

              <TextField.Root defaultValue='Apollo'>
                <TextField.Label>Project name</TextField.Label>
                <TextField.Control />
                <TextField.Description>Shown in URLs and deploy previews.</TextField.Description>
              </TextField.Root>

              <Select.Root defaultSelectedKey='preview'>
                <Select.Label>Default environment</Select.Label>
                <Select.Trigger>
                  <Select.Value />
                </Select.Trigger>
                <Select.Popover>
                  <Select.List>
                    <Select.Item id='production'>Production</Select.Item>
                    <Select.Item id='preview'>Preview</Select.Item>
                    <Select.Item id='staging'>Staging</Select.Item>
                  </Select.List>
                </Select.Popover>
              </Select.Root>

              <Slider.Root
                defaultValue={70}
                minValue={0}
                maxValue={100}
                step={5}
                aria-label='Rollout percentage'
              >
                <Slider.Label>Rollout</Slider.Label>
                <Slider.Output />
                <Slider.Track>
                  <Slider.Fill />
                  <Slider.Thumb />
                </Slider.Track>
              </Slider.Root>

              <Switch defaultSelected>Auto-deploy on push to main</Switch>
              <Checkbox defaultSelected>Comment the preview URL on the pull request</Checkbox>

              <div className='preview-actions'>
                <Button
                  onPress={() => toasts.add({ title: 'Settings saved', tone: 'success' }, { timeout: 4000 })}
                  size='sm'
                >
                  Save changes
                </Button>
                <Button
                  emphasis='ghost'
                  size='sm'
                >
                  Reset
                </Button>
              </div>
            </section>
          </div>

          <section className='preview-panel preview-panel--flush'>
            <header className='preview-panel-head preview-panel-head--bar'>
              <div className='preview-panel-titles'>
                <Text
                  size='title-sm'
                  as='strong'
                >
                  Recent deployments
                </Text>
                <Status
                  size='sm'
                  tone='success'
                  pulse
                >
                  Watching main
                </Status>
              </div>
              <SegmentedControl.Root
                aria-label='Time range'
                selectionMode='single'
                selectedKeys={[range]}
                onSelectionChange={(keys) => setRange([...keys][0] as string)}
              >
                <SegmentedControl.Item id='24h'>24h</SegmentedControl.Item>
                <SegmentedControl.Item id='7d'>7 days</SegmentedControl.Item>
                <SegmentedControl.Item id='30d'>30 days</SegmentedControl.Item>
              </SegmentedControl.Root>
            </header>

            <Table.Root
              aria-label='Recent deployments'
              selectionMode='multiple'
            >
              <Table.Header>
                <Table.Column>
                  <Checkbox slot='selection' />
                </Table.Column>
                <Table.Column isRowHeader>Deployment</Table.Column>
                <Table.Column>Status</Table.Column>
                <Table.Column>Branch</Table.Column>
                <Table.Column>Owner</Table.Column>
                <Table.Column className='preview-num'>Build</Table.Column>
                <Table.Column>Deployed</Table.Column>
              </Table.Header>
              <Table.Body>
                {deployments.map((row) => (
                  <Table.Row
                    key={row.id}
                    id={row.id}
                  >
                    <Table.Cell>
                      <Checkbox slot='selection' />
                    </Table.Cell>
                    <Table.Cell>
                      <Text
                        size='body-sm'
                        as='strong'
                      >
                        {row.name}
                      </Text>{' '}
                      <Text
                        size='body-sm'
                        tone='muted'
                      >
                        · {row.environment}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Status
                        size='sm'
                        tone={toneFor(row.status)}
                      >
                        {row.status}
                      </Status>
                    </Table.Cell>
                    <Table.Cell>
                      <code className='preview-code'>{row.branch}</code>
                    </Table.Cell>
                    <Table.Cell>
                      <span className='preview-person'>
                        <Avatar.Root size='sm'>
                          <Avatar.Fallback>{row.owner.initials}</Avatar.Fallback>
                        </Avatar.Root>
                        <Text size='body-sm'>{row.owner.name}</Text>
                      </span>
                    </Table.Cell>
                    <Table.Cell className='preview-num'>{row.build}</Table.Cell>
                    <Table.Cell>
                      <Text
                        size='body-sm'
                        tone='muted'
                      >
                        {row.deployed}
                      </Text>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </section>

          <section className='preview-strip'>
            <Status tone='success'>All environments operational</Status>
            <Text
              size='body-sm'
              tone='muted'
            >
              Last promoted 4 minutes ago by Ada Lovelace · apl-8f3c2
            </Text>
            <div className='preview-strip-actions'>
              <Dialog.Trigger>
                <Button
                  emphasis='outline'
                  size='sm'
                >
                  Roll back…
                </Button>
                <Dialog.Overlay isDismissable>
                  <Dialog.Panel role='alertdialog'>
                    {({ close }) => (
                      <>
                        <Dialog.Title>Roll back production?</Dialog.Title>
                        <Dialog.Description>
                          Apollo · production returns to apl-7f0a1. Eight deploys are superseded.
                        </Dialog.Description>
                        <Dialog.Footer>
                          <Button
                            emphasis='ghost'
                            onPress={close}
                          >
                            Keep it
                          </Button>
                          <Button
                            tone='danger'
                            onPress={() => {
                              close();
                              toasts.add({ title: 'Rolled back to apl-7f0a1', tone: 'warning' });
                            }}
                          >
                            Roll back
                          </Button>
                        </Dialog.Footer>
                      </>
                    )}
                  </Dialog.Panel>
                </Dialog.Overlay>
              </Dialog.Trigger>
            </div>
          </section>

          <p className='preview-credits'>
            Composited from 18 families: page, breadcrumbs, tag, badge, status, button, avatar, metrics card,
            chart, text field, select, slider, switch, checkbox, segmented control, table, dialog, toast.
          </p>
            </>
          )}
        </Page.Content>
      </Page.Root>
    </div>
  );
}

// ── the gallery ─────────────────────────────────────────────────────────────────────────────────
/**
 * The gallery answers "what does this family look like under the theme" without the story of a page.
 * It stays flat on purpose: a second product page inside one studio is a maintenance bill.
 */
export function ComponentGrid() {
  const [density, setDensity] = useState('md');
  const chips = useMemo(() => ['Paid', 'Pending', 'Overdue'], []);

  return (
    <div className='gallery'>
      <section className='gallery-group'>
        <h3>Actions</h3>
        <div className='gallery-row'>
          <Button>Primary</Button>
          <Button emphasis='soft'>Soft</Button>
          <Button emphasis='outline'>Outline</Button>
          <Button emphasis='ghost'>Ghost</Button>
          <Button
            emphasis='soft'
            tone='danger'
          >
            Danger
          </Button>
          <Button isDisabled>Disabled</Button>
        </div>
        <div className='gallery-row'>
          <Button size='sm'>Small</Button>
          <Button size='md'>Medium</Button>
          <Button size='lg'>Large</Button>
        </div>
      </section>

      <section className='gallery-group'>
        <h3>Inputs</h3>
        <div className='gallery-grid'>
          <TextField.Root defaultValue='ada@example.com'>
            <TextField.Label>Email</TextField.Label>
            <TextField.Control />
            <TextField.Description>Used for receipts only.</TextField.Description>
          </TextField.Root>
          <TextField.Root
            defaultValue='not-an-email'
            isInvalid
          >
            <TextField.Label>Work email</TextField.Label>
            <TextField.Control />
            <TextField.Error>That address is not valid.</TextField.Error>
          </TextField.Root>
          <Select.Root defaultSelectedKey='team'>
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
        </div>
        <div className='gallery-col'>
          <Switch defaultSelected>Email me about releases</Switch>
          <Checkbox>Subscribe to the changelog</Checkbox>
        </div>
      </section>

      <section className='gallery-group'>
        <h3>Selection and status</h3>
        <SegmentedControl.Root
          aria-label='Density'
          selectionMode='single'
          selectedKeys={[density]}
          onSelectionChange={(keys) => setDensity([...keys][0] as string)}
        >
          <SegmentedControl.Item id='sm'>Compact</SegmentedControl.Item>
          <SegmentedControl.Item id='md'>Comfortable</SegmentedControl.Item>
          <SegmentedControl.Item id='lg'>Spacious</SegmentedControl.Item>
        </SegmentedControl.Root>
        <div className='gallery-row'>
          <Status tone='success'>Operational</Status>
          <Status tone='warning'>Degraded</Status>
          <Status tone='danger'>Outage</Status>
          <Status tone='neutral'>Unknown</Status>
        </div>
        <div className='gallery-row'>
          <TagGroup.Root aria-label='Status'>
            <TagGroup.List>
              <TagGroup.Tag tone='success'>{chips[0]}</TagGroup.Tag>
              <TagGroup.Tag tone='warning'>{chips[1]}</TagGroup.Tag>
              <TagGroup.Tag tone='danger'>{chips[2]}</TagGroup.Tag>
            </TagGroup.List>
          </TagGroup.Root>
          <Badge tone='accent'>v2.4</Badge>
          <Badge
            tone='success'
            emphasis='outline'
          >
            Ready
          </Badge>
        </div>
      </section>

      <section className='gallery-group'>
        <h3>Metrics</h3>
        <div className='gallery-grid gallery-grid--3'>
          <MetricsCard
            label='Deployments'
            value='1,284'
            delta={{ value: '+12.4%', tone: 'success', direction: 'up' }}
            comparison='vs. last 30 days'
          />
          <MetricsCard
            label='p95 latency'
            value='248'
            unit='ms'
            delta={{ value: '−18ms', tone: 'success', direction: 'down' }}
            comparison='vs. last 30 days'
          />
          <MetricsCard
            label='Failed builds'
            value='7'
            delta={{ value: '+3', tone: 'danger', direction: 'up' }}
            comparison='vs. last 30 days'
          />
        </div>
      </section>
    </div>
  );
}

// ── type specimen ───────────────────────────────────────────────────────────────────────────────
const RAMP: { token: string; label: string }[] = [
  { token: 'color.fg.default', label: 'fg' },
  { token: 'color.fg.muted', label: 'muted' },
  { token: 'color.fg.subtle', label: 'subtle' },
  { token: 'color.fg.accent', label: 'accent' },
  // The label role: a palette's quiet second voice, used by an eyebrow or a section label. It is checked here with the
  // same 4.5:1 floor as the other ink, because it is text even when it is a label.
  { token: 'color.fg.label', label: 'label' },
  { token: 'color.border.subtle', label: 'border' },
];

/**
 * The ramp with its numbers. The hexes and the ratios are read from the theme the studio just built, not
 * typed into the markup: a specimen that states its own contrast is a claim, and this one is a measurement.
 */
function Ramp({ tokens }: { tokens: Record<string, string> }) {
  const canvas = tokens['color.bg.canvas'];
  return (
    <ul className='ramp'>
      {RAMP.map(({ token, label }) => {
        const value = tokens[token];
        const ratio = value && canvas && token.startsWith('color.fg.') ? contrastRatio(value, canvas) : null;
        return (
          <li
            key={token}
            className='ramp__sw'
          >
            <span
              className='ramp__chip'
              style={{ background: value }}
            />
            <b>{label}</b>
            <span className='ramp__hex'>{value}</span>
            <span className='ramp__ratio'>{ratio === null ? '—' : `${ratio.toFixed(1)}:1`}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function TypeSpecimen({
  state,
  tokens,
  onPick,
  choices,
}: {
  state: StudioState;
  tokens: Record<string, string>;
  onPick: (serif: string) => void;
  choices: readonly string[];
}) {
  return (
    <div className='specimen'>
      <section className='specimen-block'>
        <p className='specimen-kicker'>Bound to the theme</p>
        <p className='specimen-display'>Deployment health, at a glance</p>
        <p className='specimen-headline'>Rollbacks are one click</p>
        <p className='specimen-body'>
          Every environment reports here, and the audit trail keeps who did what. Deploys run in 41 seconds on
          average across the fleet.
        </p>
        <p className='specimen-mono'>apl-8f3c2 · feat/checkout-v2 · 202 accepted</p>
        <Ramp tokens={tokens} />
        <p className='specimen-caption'>
          display and headline → <b>{state.serif}</b> · body and controls → <b>{state.sans}</b> · identifiers →{' '}
          <b>{state.mono}</b>
        </p>
      </section>
      <section className='specimen-block'>
        <p className='specimen-kicker'>Serif candidates, same sample</p>
        <ul className='specimen-list'>
          {choices.map((family) => (
            <li key={family}>
              <button
                type='button'
                className='specimen-candidate'
                data-selected={family === state.serif}
                onClick={() => onPick(family)}
              >
                <span className='specimen-name'>{family}</span>
                <span
                  className='specimen-line'
                  style={{ fontFamily: `"${family}", Georgia, serif` }}
                >
                  Deployment health
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
