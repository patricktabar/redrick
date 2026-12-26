import type { ReactNode } from 'react';
import { Button } from '@patricktabar/redrick-react/button';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Link } from '@patricktabar/redrick-react/link';
import { FileTrigger } from '@patricktabar/redrick-react/file-trigger';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import { Keyboard } from '@patricktabar/redrick-react/keyboard';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { TextArea } from '@patricktabar/redrick-react/text-area';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Radio, RadioGroup } from '@patricktabar/redrick-react/radio';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Form } from '@patricktabar/redrick-react/form';
import { Select } from '@patricktabar/redrick-react/select';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { NumberField } from '@patricktabar/redrick-react/number-field';
import { TokenField } from '@patricktabar/redrick-react/token-field';
import { ColorPicker } from '@patricktabar/redrick-react/color-picker';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { TimeField } from '@patricktabar/redrick-react/time-field';
import { DatePicker } from '@patricktabar/redrick-react/date-picker';
import { DateRangePicker } from '@patricktabar/redrick-react/date-range-picker';
import { Table } from '@patricktabar/redrick-react/table';
import { ListBox } from '@patricktabar/redrick-react/list-box';
import { GridList } from '@patricktabar/redrick-react/grid-list';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { Separator } from '@patricktabar/redrick-react/separator';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { Meter } from '@patricktabar/redrick-react/meter';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Spinner } from '@patricktabar/redrick-react/spinner';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { Sheet } from '@patricktabar/redrick-react/sheet';
import { Popover } from '@patricktabar/redrick-react/popover';
import { Tooltip } from '@patricktabar/redrick-react/tooltip';
import { Menu } from '@patricktabar/redrick-react/menu';
import { ScrollArea } from '@patricktabar/redrick-react/scroll-area';
import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import { Tabs } from '@patricktabar/redrick-react/tabs';
import { Disclosure } from '@patricktabar/redrick-react/disclosure';
import { ThemeToggle } from '@patricktabar/redrick-react/theme-toggle';
import { CanvasNode } from '@patricktabar/redrick-react/canvas-node';
import { Heading, Text } from '@patricktabar/redrick-react/typography';
import { registry } from '@patricktabar/redrick-react/registry';
import { parseColor, TokenFieldValue } from 'react-aria-components';
import { parseDate, parseTime } from '@internationalized/date';
import { studioToasts } from './toasts.ts';

/**
 * The gallery is the second question a theme asks: not «how does this page look» but «how does this family
 * look, in the states it will be read in». Every entry is a live component on Italian copy, grouped by the
 * job it does, and the families that are not tested yet are listed by name — never imported, never rendered
 * as if they existed.
 */
export type Category = 'actions' | 'forms' | 'dates' | 'data' | 'feedback' | 'overlays' | 'navigation';

export const CATEGORY_LABEL: Record<Category, string> = {
  actions: 'Actions',
  forms: 'Forms',
  dates: 'Dates',
  data: 'Date',
  feedback: 'Feedback',
  overlays: 'Overlays',
  navigation: 'Navigation',
};

const QUOTES = [
  { client: 'Querceta building', amount: '€ 9,880.00', state: 'In review' },
  { client: 'Le Magnolie', amount: '€ 12,450.50', state: 'Signed' },
  { client: 'Villa San Gervaso', amount: '€ 3,204.00', state: 'Expired' },
];

const CalendarBody = () => (
  <>
    <Calendar.Header>
      <Calendar.NavButton
        direction='previous'
        aria-label='Previous month'
      />
      <Calendar.Heading />
      <Calendar.NavButton
        direction='next'
        aria-label='Next month'
      />
    </Calendar.Header>
    <Calendar.Grid>
      <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
      <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
    </Calendar.Grid>
  </>
);

const RangeBody = () => (
  <>
    <RangeCalendar.Header>
      <RangeCalendar.NavButton
        direction='previous'
        aria-label='Previous month'
      />
      <RangeCalendar.Heading />
      <RangeCalendar.NavButton
        direction='next'
        aria-label='Next month'
      />
    </RangeCalendar.Header>
    <RangeCalendar.Grid>
      <RangeCalendar.GridHeader>
        {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
      </RangeCalendar.GridHeader>
      <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
    </RangeCalendar.Grid>
  </>
);

const DEMOS: { id: string; category: Category; demo: ReactNode }[] = [
  {
    id: 'button',
    category: 'actions',
    demo: (
      <div className='demo-row'>
        <Button>Send quote</Button>
        <Button emphasis='outline'>Save draft</Button>
        <Button emphasis='ghost'>Cancel</Button>
        <Button isDisabled>Sent</Button>
      </div>
    ),
  },
  {
    id: 'toggle-button',
    category: 'actions',
    demo: (
      <ToggleButtonGroup
        selectionMode='single'
        aria-label='Quote status'
        defaultSelectedKeys={['review']}
      >
        <ToggleButton id='review'>In review</ToggleButton>
        <ToggleButton id='signed'>Signed</ToggleButton>
        <ToggleButton id='expired'>Expired</ToggleButton>
      </ToggleButtonGroup>
    ),
  },
  {
    id: 'link',
    category: 'actions',
    demo: (
      <div className='demo-stack'>
        <Link href='#'>See the full quote</Link>
        <Link href='#'>Open the land registry record (PDF, 240 kB)</Link>
      </div>
    ),
  },
  {
    id: 'file-trigger',
    category: 'actions',
    demo: (
      <FileTrigger onSelect={() => {}}>
        <Button emphasis='outline'>Attach the bill of quantities</Button>
      </FileTrigger>
    ),
  },
  {
    id: 'toolbar',
    category: 'actions',
    demo: (
      <Toolbar.Root aria-label='Project actions'>
        <Toolbar.Group>
          <Button emphasis='ghost'>Edit</Button>
          <Button emphasis='ghost'>Duplicate</Button>
          <Button emphasis='ghost'>Archive</Button>
        </Toolbar.Group>
      </Toolbar.Root>
    ),
  },
  {
    id: 'keyboard',
    category: 'actions',
    demo: (
      <div className='demo-row'>
        <Keyboard>⌘ K</Keyboard>
        <Text size='body-sm' tone='muted'>Search quotes</Text>
      </div>
    ),
  },
  {
    id: 'text-field',
    category: 'forms',
    demo: (
      <div className='demo-stack'>
        <TextField.Root defaultValue='Immobiliare Fiorentina S.r.l.'>
          <TextField.Label>Registered name</TextField.Label>
          <TextField.Control />
          <TextField.Description>How it appears on the invoice and the contract.</TextField.Description>
        </TextField.Root>
        <TextField.Root
          defaultValue='061234567'
          isInvalid
        >
          <TextField.Label>VAT number</TextField.Label>
          <TextField.Control />
          <TextField.Error>The VAT number needs 11 digits: you entered 9.</TextField.Error>
        </TextField.Root>
      </div>
    ),
  },
  {
    id: 'text-area',
    category: 'forms',
    demo: (
      <TextArea.Root
        defaultValue='Access from the inner courtyard, buzzer 7. The scaffolding goes up after 8:30.'
        maxLength={400}
      >
        <TextArea.Label>Notes for the site</TextArea.Label>
        <TextArea.Control rows={3} />
        <TextArea.Count />
      </TextArea.Root>
    ),
  },
  {
    id: 'checkbox',
    category: 'forms',
    demo: (
      <div className='demo-stack'>
        <Checkbox defaultSelected>I agree to the data processing for this quote.</Checkbox>
        <Checkbox>Send a reminder the day before the site visit</Checkbox>
        <Checkbox isDisabled>Digital signature already on file</Checkbox>
      </div>
    ),
  },
  {
    id: 'radio',
    category: 'forms',
    demo: (
      <RadioGroup
        aria-label='Payment method'
        defaultValue='bank'
      >
        <Radio value='bank'>Bank transfer, 30 days from signature</Radio>
        <Radio value='cash'>Direct delivery to site</Radio>
      </RadioGroup>
    ),
  },
  {
    id: 'switch',
    category: 'forms',
    demo: (
      <div className='demo-stack'>
        <Switch defaultSelected>Send a reminder the day before the site visit</Switch>
        <Switch>Summarise open quotes every Monday morning</Switch>
      </div>
    ),
  },
  {
    id: 'slider',
    category: 'forms',
    demo: (
      <Slider.Root
        defaultValue={0.3}
        minValue={0}
        maxValue={1}
        step={0.05}
        formatOptions={{ style: 'percent' }}
        aria-label='Deposit required'
      >
        <Slider.Label>Deposit required</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider.Root>
    ),
  },
  {
    id: 'form',
    category: 'forms',
    demo: (
      <Form.Root onSubmit={(event) => event.preventDefault()}>
        <TextField.Root
          defaultValue='Apollo'
          isRequired
        >
          <TextField.Label>Project name</TextField.Label>
          <TextField.Control />
        </TextField.Root>
        <Form.Actions>
          <Button
            type='submit'
            size='sm'
          >
            Issue the quote
          </Button>
        </Form.Actions>
      </Form.Root>
    ),
  },
  {
    id: 'select',
    category: 'forms',
    demo: (
      <Select.Root defaultSelectedKey='facade'>
        <Select.Label>Type of works</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='facade'>Facade renovation</Select.Item>
            <Select.Item id='roof'>Roof waterproofing</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    ),
  },
  {
    id: 'combo-box',
    category: 'forms',
    demo: (
      <ComboBox.Root defaultSelectedKey='Firenze'>
        <ComboBox.Label>Site municipality</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {['Firenze', 'Fiesole', 'Bagno a Ripoli'].map((town) => (
              <ComboBox.Item
                key={town}
                id={town}
              >
                {town}
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    ),
  },
  {
    id: 'search-field',
    category: 'forms',
    demo: (
      <SearchField
        label='Search'
        placeholder='Client or quote number'
        defaultValue='Querceta'
      />
    ),
  },
  {
    id: 'number-field',
    category: 'forms',
    demo: (
      <NumberField.Root
        defaultValue={42}
        minValue={1}
        maxValue={200}
      >
        <NumberField.Label>Units</NumberField.Label>
        <NumberField.Group>
          <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
          <NumberField.Input />
          <NumberField.Increment slot='increment'>+</NumberField.Increment>
        </NumberField.Group>
        <NumberField.Description>Used to work out the share per unit.</NumberField.Description>
      </NumberField.Root>
    ),
  },
  {
    id: 'token-field',
    category: 'forms',
    demo: (
      <TokenField.Root
        aria-label='Quote assignees'
        defaultValue={new TokenFieldValue([{ type: 'token', text: 'Marta Bellini' }, { type: 'token', text: 'Gianni Ferretti' }])}
      >
        <TokenField.Label>Assignees</TokenField.Label>
        <TokenField.Input>
          {(segment) =>
            segment.type === 'token' ? <TokenField.Token>{segment.text}</TokenField.Token> : <span>{segment.text}</span>
          }
        </TokenField.Input>
      </TokenField.Root>
    ),
  },
  {
    id: 'color-picker',
    category: 'forms',
    demo: (
      <ColorPicker.Root defaultValue={parseColor('#b4232f')}>
        <ColorPicker.Label>Label colour</ColorPicker.Label>
        <ColorPicker.Trigger>
          <ColorPicker.Swatch />
          <span>#B4232F</span>
        </ColorPicker.Trigger>
      </ColorPicker.Root>
    ),
  },
  {
    id: 'date-field',
    category: 'dates',
    demo: (
      <DateField.Root defaultValue={parseDate('2026-12-18')}>
        <DateField.Label>Site visit date</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Description>The surveyor confirms within 48 hours.</DateField.Description>
      </DateField.Root>
    ),
  },
  {
    id: 'time-field',
    category: 'dates',
    demo: (
      <TimeField.Root defaultValue={parseTime('08:30')}>
        <TimeField.Label>Site access hours</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        <TimeField.Description>The main door stays open until 12:30.</TimeField.Description>
      </TimeField.Root>
    ),
  },
  {
    id: 'date-picker',
    category: 'dates',
    demo: (
      <DatePicker.Root defaultValue={parseDate('2026-12-18')}>
        <DatePicker.Label>Site visit date</DatePicker.Label>
        <DatePicker.Group>
          <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
          <DatePicker.Button aria-label='Open the calendar' />
        </DatePicker.Group>
      </DatePicker.Root>
    ),
  },
  {
    id: 'date-range-picker',
    category: 'dates',
    demo: (
      <DateRangePicker.Root defaultValue={{ start: parseDate('2026-12-15'), end: parseDate('2026-12-19') }}>
        <DateRangePicker.Label>Works delivery window</DateRangePicker.Label>
        <DateRangePicker.Group>
          <DateRangePicker.StartInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.StartInput>
          <span className='rdk-daterange__separator'>–</span>
          <DateRangePicker.EndInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.EndInput>
          <DateRangePicker.Button aria-label='Open the calendar' />
        </DateRangePicker.Group>
      </DateRangePicker.Root>
    ),
  },
  {
    id: 'calendar',
    category: 'dates',
    demo: (
      <Calendar.Root
        aria-label='Site visit date'
        defaultValue={parseDate('2026-12-18')}
      >
        <CalendarBody />
      </Calendar.Root>
    ),
  },
  {
    id: 'range-calendar',
    category: 'dates',
    demo: (
      <RangeCalendar.Root
        aria-label='Works delivery window'
        defaultValue={{ start: parseDate('2026-12-15'), end: parseDate('2026-12-19') }}
      >
        <RangeBody />
      </RangeCalendar.Root>
    ),
  },
  {
    id: 'table',
    category: 'data',
    demo: (
      <Table.Root aria-label='Quotes this month'>
        <Table.Header>
          <Table.Column isRowHeader>Client</Table.Column>
          <Table.Column>Amount</Table.Column>
          <Table.Column>Status</Table.Column>
        </Table.Header>
        <Table.Body>
          {QUOTES.map((row) => (
            <Table.Row
              key={row.client}
              id={row.client}
            >
              <Table.Cell>{row.client}</Table.Cell>
              <Table.Cell>{row.amount}</Table.Cell>
              <Table.Cell>{row.state}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    ),
  },
  {
    id: 'list-box',
    category: 'data',
    demo: (
      <ListBox.Root aria-label='Open quotes'>
        {QUOTES.map((row) => (
          <ListBox.Item
            key={row.client}
            id={row.client}
          >
            {row.client} · {row.amount}
          </ListBox.Item>
        ))}
      </ListBox.Root>
    ),
  },
  {
    id: 'grid-list',
    category: 'data',
    demo: (
      <GridList.Root
        aria-label='Site documents'
        selectionMode='single'
      >
        {['Site visit', 'Quote', 'Signature'].map((doc, index) => (
          <GridList.Item
            key={doc}
            id={`doc-${index}`}
          >
            {doc}
          </GridList.Item>
        ))}
      </GridList.Root>
    ),
  },
  {
    id: 'tag-group',
    category: 'data',
    demo: (
      <TagGroup.Root aria-label='Case states'>
        <TagGroup.List>
          <TagGroup.Tag tone='accent'>In review</TagGroup.Tag>
          <TagGroup.Tag tone='success'>Signed</TagGroup.Tag>
          <TagGroup.Tag tone='danger'>Expired</TagGroup.Tag>
          <TagGroup.Tag tone='warning'>To chase</TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>
    ),
  },
  {
    id: 'avatar',
    category: 'data',
    demo: (
      <div className='demo-row'>
        <Avatar.Root size='md'>
          <Avatar.Fallback>MB</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root size='md'>
          <Avatar.Fallback>GF</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root size='md'>
          <Avatar.Fallback>SC</Avatar.Fallback>
        </Avatar.Root>
      </div>
    ),
  },
  {
    id: 'progress-bar',
    category: 'data',
    demo: (
      <ProgressBar
        label='Works completed'
        value={68}
        showValue
      />
    ),
  },
  {
    id: 'meter',
    category: 'data',
    demo: (
      <Meter
        label='Committed budget'
        value={32400}
        maxValue={48500}
        showValue
        formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />
    ),
  },
  {
    id: 'separator',
    category: 'data',
    demo: (
      <div className='demo-stack'>
        <Text size='title-sm' as='strong'>Works completed</Text>
        <Separator />
        <Text size='body-sm' tone='muted'>Scaffolding up, south facade rendered.</Text>
      </div>
    ),
  },
  {
    id: 'banner',
    category: 'feedback',
    demo: (
      <Banner
        tone='warning'
        title='3 quotes awaiting signature'
        action={<Button emphasis='outline'>Chase clients</Button>}
      >
        The oldest has been stuck for twelve days: Condominio Le Magnolie, € 12,450.50.
      </Banner>
    ),
  },
  {
    id: 'toast',
    category: 'feedback',
    demo: (
      <div className='demo-stack'>
        <Text size='body-sm' tone='muted'>The toast appears in the corner of the studio.</Text>
        <Button
          emphasis='outline'
          onPress={() => studioToasts.add({ title: 'Quote sent', tone: 'success' })}
        >
          Show a toast
        </Button>
      </div>
    ),
  },
  {
    id: 'spinner',
    category: 'feedback',
    demo: (
      <div className='demo-row'>
        <Spinner aria-label='Loading quotes' />
        <Text size='body-sm' tone='muted'>Loading quotes…</Text>
      </div>
    ),
  },
  {
    id: 'skeleton',
    category: 'feedback',
    demo: (
      <div className='demo-card'>
        <Skeleton width='45%' height='14px' />
        <Skeleton width='30%' height='28px' />
        <Skeleton lines={2} width='85%' />
      </div>
    ),
  },
  {
    id: 'dialog',
    category: 'overlays',
    demo: (
      <Dialog.Trigger>
        <Button emphasis='outline'>Delete draft</Button>
        <Dialog.Overlay isDismissable>
          <Dialog.Panel role='alertdialog'>
            {({ close }) => (
              <>
                <Dialog.Title>Delete the draft?</Dialog.Title>
                <Dialog.Description>
                  The draft quote will be deleted together with its line items.
                </Dialog.Description>
                <Dialog.Footer>
                  <Button emphasis='ghost' onPress={close}>Keep the draft</Button>
                  <Button tone='danger' onPress={close}>Delete</Button>
                </Dialog.Footer>
              </>
            )}
          </Dialog.Panel>
        </Dialog.Overlay>
      </Dialog.Trigger>
    ),
  },
  {
    id: 'sheet',
    category: 'overlays',
    demo: (
      <Sheet.Trigger>
        <Button emphasis='outline'>Filters</Button>
        <Sheet.Overlay isDismissable side='right'>
          <Sheet.Panel>
            {({ close }) => (
              <>
                <Sheet.Header>
                  <Sheet.Title>Quote filters</Sheet.Title>
                  <Sheet.Close aria-label='Close' onPress={close}>×</Sheet.Close>
                </Sheet.Header>
                <div className='demo-stack'>
                  <Checkbox defaultSelected>In review only</Checkbox>
                  <Checkbox>Assigned to me</Checkbox>
                </div>
              </>
            )}
          </Sheet.Panel>
        </Sheet.Overlay>
      </Sheet.Trigger>
    ),
  },
  {
    id: 'popover',
    category: 'overlays',
    demo: (
      <Popover.Trigger>
        <Button emphasis='outline'>Filters</Button>
        <Popover.Root>
          <Popover.Panel>
            <Popover.Title>Quote filters</Popover.Title>
            <div className='demo-stack'>
              <Checkbox defaultSelected>In review only</Checkbox>
              <Checkbox>Assigned to me</Checkbox>
            </div>
          </Popover.Panel>
        </Popover.Root>
      </Popover.Trigger>
    ),
  },
  {
    id: 'tooltip',
    category: 'overlays',
    demo: (
      <Tooltip.Trigger>
        <Button emphasis='outline'>Total including VAT</Button>
        <Tooltip.Root>€ 9,880.00 plus 10% VAT: € 10,868.00</Tooltip.Root>
      </Tooltip.Trigger>
    ),
  },
  {
    id: 'menu',
    category: 'overlays',
    demo: (
      <Menu.Trigger>
        <Button emphasis='outline'>Quote actions</Button>
        <Menu.Popover>
          <Menu.Root>
            <Menu.Item id='open'>Open the quote</Menu.Item>
            <Menu.Item id='duplicate'>Duplicate for another building</Menu.Item>
            <Menu.Separator />
            <Menu.Item id='delete' emphasis='danger'>Delete draft</Menu.Item>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>
    ),
  },
  {
    id: 'scroll-area',
    category: 'overlays',
    demo: (
      <ScrollArea maxHeight='140px'>
        {QUOTES.concat(QUOTES).map((row, index) => (
          <p key={`${row.client}-${index}`} className='demo-scroll-row'>
            <span>{row.client}</span>
            <span>{row.amount}</span>
          </p>
        ))}
      </ScrollArea>
    ),
  },
  {
    id: 'breadcrumbs',
    category: 'navigation',
    demo: (
      <Breadcrumbs.Root>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Quotes</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Querceta building</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link>PRV-2026-0417</Breadcrumbs.Link>
        </Breadcrumbs.Item>
      </Breadcrumbs.Root>
    ),
  },
  {
    id: 'tabs',
    category: 'navigation',
    demo: (
      <Tabs.Root defaultSelectedKey='quote'>
        <Tabs.List aria-label='Quote sections'>
          <Tabs.Tab id='quote'>Quote</Tabs.Tab>
          <Tabs.Tab id='items'>Line items</Tabs.Tab>
          <Tabs.Tab id='history'>History</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='quote'>Facade renovation, 42 units.</Tabs.Panel>
        <Tabs.Panel id='items'>Scaffolding, rendering and painting.</Tabs.Panel>
        <Tabs.Panel id='history'>Draft created 4 March, sent on the 6th.</Tabs.Panel>
      </Tabs.Root>
    ),
  },
  {
    id: 'disclosure',
    category: 'navigation',
    demo: (
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Site visit details</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>
          The surveyor found two downpipes to replace and a crack on the south facade.
        </Disclosure.Panel>
      </Disclosure.Root>
    ),
  },
  {
    id: 'theme-toggle',
    category: 'navigation',
    demo: (
      <ThemeToggle
        storageKey='studio.gallery.theme'
        labels={{
          light: 'Light',
          dark: 'Dark',
          system: 'System',
          nextLight: 'Switch to light',
          nextDark: 'Switch to dark',
          nextSystem: 'Follow the system',
        }}
      />
    ),
  },
  {
    id: 'canvas-node',
    category: 'navigation',
    demo: (
      <CanvasNode.Root
        kicker='Quote'
        title='Querceta building'
        meta='in review · 12 days'
        status='In review'
        selected
      />
    ),
  },
  {
    id: 'typography',
    category: 'navigation',
    demo: (
      <div className='demo-stack'>
        <Heading level={3} size='title-md'>Facade renovation</Heading>
        <Text as='p' size='body-sm'>The scaffolding stays up for twelve days.</Text>
        <Text as='code' size='code' family='mono'>PRV-2026-0417</Text>
      </div>
    ),
  },
];

const TESTED = new Set(DEMOS.map((entry) => entry.id));

/**
 * Families the registry lists without documented variables. They ship — every one has its directory and
 * its export — this tab simply has no demo card for them. The heading says that instead of calling them
 * planned: they were never unbuilt.
 */
const PLANNED = registry.filter((row) => row.status !== 'tested' && !TESTED.has(row.id));

export function GalleryTab() {
  const categories = Object.keys(CATEGORY_LABEL) as Category[];

  return (
    <div className='gallery'>
      {categories.map((category) => {
        const entries = DEMOS.filter((entry) => entry.category === category);
        if (entries.length === 0) return null;
        return (
          <section
            key={category}
            className='gallery-group'
          >
            <header className='gallery-head'>
              <h3>{CATEGORY_LABEL[category]}</h3>
              <span className='gallery-count'>{entries.length}</span>
            </header>
            <div className='gallery-grid'>
              {entries.map((entry) => (
                <article
                  key={entry.id}
                  className='gallery-card'
                >
                  <h4 className='gallery-name'>{entry.id}</h4>
                  <div className='gallery-demo'>{entry.demo}</div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <section className='gallery-group'>
        <header className='gallery-head'>
          <h3>No demo card yet</h3>
          <span className='gallery-count'>{PLANNED.length}</span>
        </header>
        <p className='gallery-note'>
          Families the registry lists without documented variables. They ship in the package like the rest
          — every one is exported from its own path — this tab just has no card for them.
        </p>
        <div className='gallery-planned'>
          {PLANNED.map((row) => (
            <span
              key={row.id}
              className='gallery-planned-item'
            >
              {row.id}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
