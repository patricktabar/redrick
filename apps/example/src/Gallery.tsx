import type { ReactNode } from 'react';
import { parseDate } from '@internationalized/date';
import { CalendarDays, ChevronDown, Minus, Plus, Search, X } from 'lucide-react';
import { AreaChart, BarChart, LineChart, ScatterChart } from '@patricktabar/redrick-react-charts';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import { Button } from '@patricktabar/redrick-react/button';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Checkbox, CheckboxGroup } from '@patricktabar/redrick-react/checkbox';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { Disclosure } from '@patricktabar/redrick-react/disclosure';
import { GridList } from '@patricktabar/redrick-react/grid-list';
import { Keyboard } from '@patricktabar/redrick-react/keyboard';
import { Link } from '@patricktabar/redrick-react/link';
import { ListBox } from '@patricktabar/redrick-react/list-box';
import { Menu } from '@patricktabar/redrick-react/menu';
import { Meter } from '@patricktabar/redrick-react/meter';
import { NumberField } from '@patricktabar/redrick-react/number-field';
import { Popover } from '@patricktabar/redrick-react/popover';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { Radio, RadioGroup } from '@patricktabar/redrick-react/radio';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Select } from '@patricktabar/redrick-react/select';
import { Separator } from '@patricktabar/redrick-react/separator';
import { Sheet } from '@patricktabar/redrick-react/sheet';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Tabs } from '@patricktabar/redrick-react/tabs';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { ToastQueue } from '@patricktabar/redrick-react/toast';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Tooltip } from '@patricktabar/redrick-react/tooltip';
import { Heading, Text } from '@patricktabar/redrick-react/typography';
import { regions } from './data.ts';

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className='example-gallery-section'>
      <div className='example-gallery-heading'>
        <Heading
          level={2}
          size='headline-sm'
        >
          {title}
        </Heading>
        <Text tone='muted'>{description}</Text>
      </div>
      <div className='example-card-grid'>{children}</div>
    </section>
  );
}

function Card({ title, children, wide }: { title?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'example-card example-card--wide' : 'example-card'}>
      {title ? (
        <Text
          size='label-md'
          tone='muted'
        >
          {title}
        </Text>
      ) : null}
      {children}
    </div>
  );
}

const money = (value: number) => `$${value.toLocaleString('en-US')}`;
const monthly = [
  { month: 'Jun', revenue: 18200, costs: 9100 },
  { month: 'Jul', revenue: 21400, costs: 9800 },
  { month: 'Aug', revenue: 19800, costs: 10400 },
  { month: 'Sep', revenue: 24100, costs: 11200 },
  { month: 'Oct', revenue: 27600, costs: 12100 },
  { month: 'Nov', revenue: 31200, costs: 13400 },
];
const weekdays = [
  { day: 'Mon', deploys: 12 },
  { day: 'Tue', deploys: 18 },
  { day: 'Wed', deploys: 9 },
  { day: 'Thu', deploys: 21 },
  { day: 'Fri', deploys: 16 },
];

const scatter = [
  { mb: 1.2, seconds: 34 },
  { mb: 1.8, seconds: 41 },
  { mb: 2.4, seconds: 47 },
  { mb: 2.9, seconds: 44 },
  { mb: 3.6, seconds: 58 },
  { mb: 4.1, seconds: 62 },
  { mb: 5.2, seconds: 71 },
  { mb: 6.0, seconds: 88 },
];

const series = [
  { key: 'revenue', label: 'Revenue', format: money },
  { key: 'costs', label: 'Costs', format: money },
];

/** Every family on one page, grouped by job: this is what a theme has to survive. */
export function Gallery({ queue }: { queue: ToastQueue }) {
  const notify = (title: string) => queue.add({ title });
  return (
    <div className='example-gallery'>
      <Section
        title='Forms'
        description='Single-line controls, numeric input and validation on one surface.'
      >
        <Card title='Sizes'>
          <Text size='body-sm'>
            sm / md / lg — 28 / 32 / 40px, the same heights the buttons use.
          </Text>
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <TextField.Root
              key={size}
              size={size}
              aria-label={`${size} field`}
            >
              <TextField.Control placeholder={`${size} control`} />
            </TextField.Root>
          ))}
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <Checkbox
              key={`check-${size}`}
              size={size}
            >
              {`${size} checkbox`}
            </Checkbox>
          ))}
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <Switch
              key={`switch-${size}`}
              size={size}
            >
              {`${size} switch`}
            </Switch>
          ))}
        </Card>
        <Card title='Sign up'>
          <TextField.Root isRequired>
            <TextField.Label>Full name</TextField.Label>
            <TextField.Control placeholder='Emily Adams' />
          </TextField.Root>
          <TextField.Root
            type='email'
            isRequired
          >
            <TextField.Label>Email</TextField.Label>
            <TextField.Control placeholder='emily.adams@example.com' />
          </TextField.Root>
          <TextField.Root
            type='password'
            isRequired
          >
            <TextField.Label>Password</TextField.Label>
            <TextField.Control />
            <TextField.Description>At least 12 characters.</TextField.Description>
          </TextField.Root>
          <Button onPress={() => notify('Account created')}>Create account</Button>
          <Button
            emphasis='outline'
            tone='neutral'
            onPress={() => notify('Continue with GitHub')}
          >
            Continue with GitHub
          </Button>
        </Card>
        <Card title='Plan and seats'>
          <Select.Root defaultSelectedKey='team'>
            <Select.Label>Plan</Select.Label>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Popover>
              <Select.List>
                <Select.Item id='solo'>Solo — 1 seat</Select.Item>
                <Select.Item id='team'>Team — 5 seats</Select.Item>
                <Select.Item id='enterprise'>Enterprise — unlimited</Select.Item>
              </Select.List>
            </Select.Popover>
          </Select.Root>
          <NumberField.Root
            defaultValue={5}
            minValue={1}
            maxValue={50}
          >
            <NumberField.Label>Seats</NumberField.Label>
            <NumberField.Group>
              <NumberField.Decrement slot='decrement'>
                <Minus className='rdk-icon' />
              </NumberField.Decrement>
              <NumberField.Input />
              <NumberField.Increment slot='increment'>
                <Plus className='rdk-icon' />
              </NumberField.Increment>
            </NumberField.Group>
            <NumberField.Description>Billed monthly per seat.</NumberField.Description>
          </NumberField.Root>
          <Slider.Root
            aria-label='Build concurrency'
            defaultValue={4}
            minValue={1}
            maxValue={10}
          >
            <Slider.Label>Build concurrency</Slider.Label>
            <Slider.Output />
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb />
            </Slider.Track>
          </Slider.Root>
        </Card>
        <Card title='Scheduling'>
          <ComboBox.Root defaultSelectedKey={regions[0]}>
            <ComboBox.Label>Region</ComboBox.Label>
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
          <DateField.Root defaultValue={parseDate('2026-12-01')}>
            <DateField.Label>Renews on</DateField.Label>
            <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          </DateField.Root>
          <TextField.Root isInvalid>
            <TextField.Label>Slug</TextField.Label>
            <TextField.Control defaultValue='Apollo Console!' />
            <TextField.Error>Lowercase letters, digits and dashes only.</TextField.Error>
          </TextField.Root>
        </Card>
        <Card title='Search'>
          <SearchField
            aria-label='Search the workspace'
            placeholder='Project, domain or deployment'
          />
          <Text
            size='body-sm'
            tone='muted'
          >
            Search fields stretch to the card, like every other single-line control.
          </Text>
        </Card>
      </Section>

      <Section
        title='Choices'
        description='Selection controls in their checked, unchecked and mixed states.'
      >
        <Card title='Notifications'>
          <CheckboxGroup
            aria-label='Notification channels'
            className='example-stack'
          >
            <Checkbox defaultSelected>Email</Checkbox>
            <Checkbox defaultSelected>Slack</Checkbox>
            <Checkbox>SMS</Checkbox>
            <Checkbox isIndeterminate>Push</Checkbox>
          </CheckboxGroup>
          <Separator />
          <Switch defaultSelected>Deploy previews</Switch>
          <Switch>Weekly digest</Switch>
          <Switch isDisabled>Maintenance mode</Switch>
        </Card>
        <Card title='Billing period'>
          <RadioGroup
            aria-label='Billing period'
            defaultValue='yearly'
            className='example-stack'
          >
            <Radio value='monthly'>Monthly</Radio>
            <Radio value='yearly'>Yearly (save 20%)</Radio>
            <Radio
              value='enterprise'
              isDisabled
            >
              Enterprise (contact us)
            </Radio>
          </RadioGroup>
          <Separator />
          <Text
            size='label-md'
            tone='muted'
          >
            Density
          </Text>
          <ToggleButtonGroup
            selectionMode='single'
            aria-label='Density'
            defaultSelectedKeys={['comfortable']}
          >
            <ToggleButton id='compact'>Compact</ToggleButton>
            <ToggleButton id='comfortable'>Comfortable</ToggleButton>
          </ToggleButtonGroup>
        </Card>
        <Card title='Filter by status'>
          <TagGroup.Root
            aria-label='Status filters'
            selectionMode='multiple'
            defaultSelectedKeys={['ready']}
          >
            <TagGroup.Label>Status</TagGroup.Label>
            <TagGroup.List>
              <TagGroup.Tag id='ready'>Ready</TagGroup.Tag>
              <TagGroup.Tag id='building'>Building</TagGroup.Tag>
              <TagGroup.Tag id='error'>Error</TagGroup.Tag>
              <TagGroup.Tag id='queued'>Queued</TagGroup.Tag>
            </TagGroup.List>
          </TagGroup.Root>
          <Separator />
          <TagGroup.Root aria-label='Status tones'>
            <TagGroup.List>
              <TagGroup.Tag tone='success'>Paid</TagGroup.Tag>
              <TagGroup.Tag tone='warning'>Pending</TagGroup.Tag>
              <TagGroup.Tag tone='danger'>Overdue</TagGroup.Tag>
              <TagGroup.Tag tone='neutral'>Draft</TagGroup.Tag>
            </TagGroup.List>
          </TagGroup.Root>
        </Card>
      </Section>

      <Section
        title='Charts'
        description='Series colours come from the theme, so a palette change is visible here first.'
      >
        <Card wide>
          <LineChart
            title='Revenue vs costs'
            description='Last six months, in USD'
            data={monthly}
            series={series}
            xKey='month'
            xLabel='Month'
          />
        </Card>
        <Card>
          <AreaChart
            title='Cumulative revenue'
            data={monthly}
            series={series}
            xKey='month'
            xLabel='Month'
            stacked
          />
        </Card>
        <Card>
          <BarChart
            title='Total spend'
            data={monthly}
            series={series}
            xKey='month'
            xLabel='Month'
            stacked
          />
        </Card>
        <Card>
          <BarChart
            title='Deploys per weekday'
            description='Ordered bars use the sequential ramp, not the categorical one'
            data={weekdays}
            series={[{ key: 'deploys', label: 'Deploys' }]}
            xKey='day'
            xLabel='Day'
            sequential
          />
        </Card>
        <Card>
          <ScatterChart
            title='Duration vs bundle size'
            description='Each point is a deployment'
            data={scatter}
            series={[{ key: 'seconds', label: 'Seconds', format: (v: number) => `${v}s` }]}
            xKey='mb'
            yKey='seconds'
            xLabel='Bundle (MB)'
            yLabel='Seconds'
          />
        </Card>
      </Section>

      <Section
        title='Feedback'
        description='Persistent banners, transient toasts and progress in every tone.'
      >
        <Card
          title='Banners'
          wide
        >
          <Banner tone='info'>Scheduled maintenance on Sunday 02:00 UTC.</Banner>
          <Banner tone='success'>Your export is ready to download.</Banner>
          <Banner tone='warning'>Build minutes are at 82% of the monthly allowance.</Banner>
          <Banner
            tone='danger'
            title='Payment failed'
          >
            We could not charge your card ending 4242.
          </Banner>
        </Card>
        <Card title='Progress and quotas'>
          <ProgressBar
            label='Migrations'
            value={64}
            showValue
          />
          <ProgressBar
            label='Backups'
            value={100}
            showValue
            tone='success'
          />
          <Meter
            label='Storage'
            value={62}
            showValue
          />
          <Meter
            label='Bandwidth'
            value={91}
            showValue
          />
          <div className='example-inline'>
            <Button
              emphasis='outline'
              size='sm'
              onPress={() => notify('Saved as a draft')}
            >
              Toast
            </Button>
            <Button
              emphasis='outline'
              size='sm'
              onPress={() => queue.add({ title: 'Deployment ready', tone: 'success' })}
            >
              Success toast
            </Button>
            <Button
              emphasis='outline'
              size='sm'
              tone='danger'
              onPress={() => queue.add({ title: 'Build failed', description: 'See the logs', tone: 'danger' })}
            >
              Error toast
            </Button>
          </div>
        </Card>
        <Card title='Loading'>
          <Skeleton
            height='96px'
            radius='surface'
          />
          <Skeleton lines={3} />
          <div className='example-inline'>
            <Skeleton
              width='40px'
              height='40px'
              radius='pill'
            />
            <Skeleton lines={2} />
          </div>
        </Card>
      </Section>

      <Section
        title='Overlays'
        description='Dialog, sheet, popover, menu and tooltip share one elevation and z scale.'
      >
        <Card title='Triggers'>
          <div className='example-inline'>
            <Dialog.Trigger>
              <Button emphasis='outline'>Dialog</Button>
              <Dialog.Overlay isDismissable>
                <Dialog.Panel>
                  {({ close }) => (
                    <>
                      <Dialog.Title>Invite a teammate</Dialog.Title>
                      <Dialog.Description>They receive an email with a sign-in link.</Dialog.Description>
                      <TextField.Root
                        type='email'
                        isRequired
                      >
                        <TextField.Label>Email</TextField.Label>
                        <TextField.Control placeholder='teammate@example.com' />
                      </TextField.Root>
                      <Dialog.Footer>
                        <Button
                          emphasis='ghost'
                          onPress={close}
                        >
                          Cancel
                        </Button>
                        <Button
                          onPress={() => {
                            notify('Invitation sent');
                            close();
                          }}
                        >
                          Send invite
                        </Button>
                      </Dialog.Footer>
                    </>
                  )}
                </Dialog.Panel>
              </Dialog.Overlay>
            </Dialog.Trigger>
            <Sheet.Trigger>
              <Button emphasis='outline'>Sheet</Button>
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
                      <CheckboxGroup
                        aria-label='Deployment filters'
                        className='example-stack'
                      >
                        <Checkbox defaultSelected>Only failed</Checkbox>
                        <Checkbox>Assigned to me</Checkbox>
                      </CheckboxGroup>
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
            <Popover.Trigger>
              <Button emphasis='outline'>Popover</Button>
              <Popover.Root>
                <Popover.Panel>
                  <Popover.Title>Invoice INV-1042</Popover.Title>
                  <Popover.Description>Issued 12 May · paid 14 May</Popover.Description>
                </Popover.Panel>
              </Popover.Root>
            </Popover.Trigger>
            <Menu.Trigger>
              <Button emphasis='outline'>Menu</Button>
              <Menu.Popover>
                <Menu.Root aria-label='Example actions'>
                  <Menu.Item
                    id='cut'
                    textValue='Cut'
                  >
                    Cut <Menu.Shortcut>⌘X</Menu.Shortcut>
                  </Menu.Item>
                  <Menu.Item
                    id='copy'
                    textValue='Copy'
                  >
                    Copy <Menu.Shortcut>⌘C</Menu.Shortcut>
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item id='archive'>Archive</Menu.Item>
                </Menu.Root>
              </Menu.Popover>
            </Menu.Trigger>
            <Tooltip.Trigger>
              <Button emphasis='outline'>Tooltip</Button>
              <Tooltip.Root>Copies the share link to the clipboard</Tooltip.Root>
            </Tooltip.Trigger>
          </div>
        </Card>
        <Card title='Keyboard'>
          <Text tone='muted'>Shortcuts stay legible next to body copy.</Text>
          <div className='example-inline'>
            <Keyboard>⌘</Keyboard>
            <Keyboard>K</Keyboard>
            <Text tone='muted'>Command palette</Text>
          </div>
          <div className='example-inline'>
            <Keyboard>⌘</Keyboard>
            <Keyboard>⇧</Keyboard>
            <Keyboard>P</Keyboard>
            <Text tone='muted'>Publish</Text>
          </div>
          <Link href='#'>Read the keyboard guide</Link>
        </Card>
      </Section>

      <Section
        title='Navigation and collections'
        description='Tabs, disclosure, list and grid selection on real items.'
      >
        <Card title='Project sections'>
          <Tabs.Root defaultSelectedKey='overview'>
            <Tabs.List aria-label='Project sections'>
              <Tabs.Tab id='overview'>Overview</Tabs.Tab>
              <Tabs.Tab id='activity'>Activity</Tabs.Tab>
              <Tabs.Tab id='settings'>Settings</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel id='overview'>Everything about the project at a glance.</Tabs.Panel>
            <Tabs.Panel id='activity'>Recent changes and comments.</Tabs.Panel>
            <Tabs.Panel id='settings'>Name, visibility and integrations.</Tabs.Panel>
          </Tabs.Root>
          <Separator />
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
        </Card>
        <Card title='Disclosure'>
          <Disclosure.Group>
            <Disclosure.Root id='preset'>
              <Disclosure.Heading>
                <Disclosure.Trigger>What is a preset?</Disclosure.Trigger>
              </Disclosure.Heading>
              <Disclosure.Panel>A set of theme values applied together: palette, radius, density.</Disclosure.Panel>
            </Disclosure.Root>
            <Disclosure.Root id='colours'>
              <Disclosure.Heading>
                <Disclosure.Trigger>Can I use my own colours?</Disclosure.Trigger>
              </Disclosure.Heading>
              <Disclosure.Panel>Yes — pass any accent to the theme generator.</Disclosure.Panel>
            </Disclosure.Root>
          </Disclosure.Group>
        </Card>
        <Card title='Projects'>
          <ListBox.Root
            aria-label='Projects'
            selectionMode='single'
            defaultSelectedKeys={['1']}
          >
            <ListBox.Item id='1'>Apollo</ListBox.Item>
            <ListBox.Item id='2'>Borealis</ListBox.Item>
            <ListBox.Item id='3'>Cassiopeia</ListBox.Item>
          </ListBox.Root>
          <Separator />
          <GridList.Root
            aria-label='Team members'
            selectionMode='single'
          >
            <GridList.Item
              id='ada'
              textValue='Ada Lovelace'
            >
              Ada Lovelace
            </GridList.Item>
            <GridList.Item
              id='grace'
              textValue='Grace Hopper'
            >
              Grace Hopper
            </GridList.Item>
            <GridList.Item
              id='linus'
              textValue='Linus Jensen'
            >
              Linus Jensen
            </GridList.Item>
          </GridList.Root>
        </Card>
      </Section>

      <Section
        title='Icons'
        description='Lucide through three size roles, coloured by the text they sit in.'
      >
        <Card title='Sizes'>
          <div className='example-icon-row'>
            <Search
              className='rdk-icon'
              data-size='sm'
            />
            <Search className='rdk-icon' />
            <Search
              className='rdk-icon'
              data-size='lg'
            />
            <Search
              className='rdk-icon'
              data-size='xl'
            />
          </div>
          <Text
            size='body-sm'
            tone='muted'
          >
            12 · 16 · 20 · 24 px
          </Text>
        </Card>
        <Card title='Colour follows the text'>
          <div className='example-icon-row'>
            <ChevronDown className='rdk-icon' />
            <X className='rdk-icon' />
            <CalendarDays className='rdk-icon' />
            <Plus className='rdk-icon' />
            <Minus className='rdk-icon' />
          </div>
          <div className='example-icon-row'>
            <Text tone='accent'>
              <Search className='rdk-icon' />
            </Text>
            <Text tone='success'>
              <Search className='rdk-icon' />
            </Text>
            <Text tone='warning'>
              <Search className='rdk-icon' />
            </Text>
            <Text tone='danger'>
              <Search className='rdk-icon' />
            </Text>
          </div>
          <Text
            size='body-sm'
            tone='muted'
          >
            Icons use currentColor, so a tone on the parent is the whole API.
          </Text>
        </Card>
      </Section>

      <Section
        title='Typography and content'
        description='The role scale, not raw pixel sizes, is what a type facet changes.'
      >
        <Card title='Type roles'>
          <Text
            as='div'
            size='display-sm'
          >
            Display
          </Text>
          <Text
            as='div'
            size='headline-md'
          >
            Headline
          </Text>
          <Text
            as='div'
            size='title-lg'
          >
            Title
          </Text>
          <Text as='div'>Body — the quick brown fox jumps over the lazy dog.</Text>
          <Text
            as='div'
            size='headline-sm'
          >
            Serif for headlines — display and headline roles.
          </Text>
          <Text
            as='div'
            size='body-sm'
            family='mono'
          >
            Mono for identifiers — apl-8f3c2 · feat/radius
          </Text>
          <div className='example-inline'>
            <Text tone='accent'>accent</Text>
            <Text tone='success'>success</Text>
            <Text tone='warning'>warning</Text>
            <Text tone='danger'>danger</Text>
            <Text tone='muted'>muted</Text>
            <Text tone='subtle'>subtle</Text>
          </div>
          <Text
            as='div'
            size='body-sm'
            tone='muted'
          >
            Muted body for supporting copy and metadata.
          </Text>
          <Text
            as='div'
            size='code'
          >
            pnpm add @patricktabar/redrick-react
          </Text>
        </Card>
        <Card title='Profile'>
          <div className='example-profile'>
            <Skeleton
              width='40px'
              height='40px'
              radius='pill'
            />
            <div>
              <Text
                size='label-lg'
                as='strong'
              >
                Emily Adams
              </Text>
              <Text
                size='body-sm'
                tone='muted'
              >
                emily.adams@example.com
              </Text>
            </div>
          </div>
          <Separator />
          <Text
            size='body-sm'
            tone='muted'
          >
            Susan Kare contributed interface elements and typefaces for the first Apple Macintosh personal computer from
            1983 to 1986.
          </Text>
          <div className='example-inline'>
            <TagGroup.Root aria-label='Project badges'>
              <TagGroup.List>
                <TagGroup.Tag tone='accent'>Fully featured</TagGroup.Tag>
                <TagGroup.Tag tone='neutral'>Open source</TagGroup.Tag>
              </TagGroup.List>
            </TagGroup.Root>
          </div>
        </Card>
      </Section>
    </div>
  );
}
