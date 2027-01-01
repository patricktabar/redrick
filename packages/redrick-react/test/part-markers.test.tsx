import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { Bubble } from '../src/components/bubble/index.ts';
import { Button } from '../src/components/button/index.ts';
import { Avatar } from '../src/components/avatar/index.ts';
import { Agent } from '../src/components/agent/index.ts';
import { Artifact } from '../src/components/artifact/index.ts';
import { AudioPlayer } from '../src/components/audio-player/index.ts';
import { CanvasNode } from '../src/components/canvas-node/index.ts';
import { ClipboardButton } from '../src/components/clipboard/index.ts';
import { Comment } from '../src/components/comment/index.ts';
import { Commit } from '../src/components/commit/index.ts';
import { CreditCard } from '../src/components/credit-card/index.ts';
import { ActionButton } from '../src/components/action-button/index.ts';
import { ActionOverlay } from '../src/components/action-overlay/index.ts';
import { Attachment } from '../src/components/attachment/index.ts';
import { Marquee } from '../src/components/marquee/index.ts';
import { Masonry, MasonryItem } from '../src/components/masonry/index.ts';
import { MessageScroller } from '../src/components/message-scroller/index.ts';
import { PromptInput } from '../src/components/prompt-input/index.ts';
import { QRCode } from '../src/components/qr-code/index.ts';
import { Sheet } from '../src/components/sheet/index.ts';
import { SidePeek } from '../src/components/side-peek/index.ts';
import { SpeechInput } from '../src/components/speech-input/index.ts';
import { SpeedDial } from '../src/components/speed-dial/index.ts';
import { SplitButton } from '../src/components/split-button/index.ts';
import { SplitView } from '../src/components/split-view/index.ts';
import { TagsInput } from '../src/components/tags-input/index.ts';
import { ThemeToggle } from '../src/components/theme-toggle/index.ts';
import { Timer } from '../src/components/timer/index.ts';
import { Badge } from '../src/components/badge/index.ts';
import { Card } from '../src/components/card/index.ts';
import { Checkbox } from '../src/components/checkbox/index.ts';
import { CodeEditor } from '../src/components/code-editor/index.ts';
import { ComboBox } from '../src/components/combo-box/index.ts';
import { CloseButton } from '../src/components/close-button/index.ts';
import { DatePicker } from '../src/components/date-picker/index.ts';
import { DateTimePicker } from '../src/components/datetime-picker/index.ts';
import { Dialog } from '../src/components/dialog/index.ts';
import { Grid } from '../src/components/grid/index.ts';
import { DateField } from '../src/components/date-field/index.ts';
import { Link } from '../src/components/link/index.ts';
import { Keyboard } from '../src/components/keyboard/index.ts';
import { Menu } from '../src/components/menu/index.ts';
import { NumberField } from '../src/components/number-field/index.ts';
import { Pagination } from '../src/components/pagination/index.ts';
import { PinInput } from '../src/components/pin-input/index.ts';
import { ProgressBar } from '../src/components/progress-bar/index.ts';
import { Pattern, PATTERN_VARIANTS } from '../src/components/pattern/index.ts';
import { AppShell } from '../src/components/app-shell/index.ts';
import { Page } from '../src/components/page/index.ts';
import { RangeCalendar } from '../src/components/range-calendar/index.ts';
import { Table } from '../src/components/table/index.ts';
import { Trace, TraceItem } from '../src/components/trace/index.ts';
import { Popover } from '../src/components/popover/index.ts';
import { Radio, RadioGroup } from '../src/components/radio/index.ts';
import { ScrollField } from '../src/components/scroll-field/index.ts';
import { Rating } from '../src/components/rating/index.ts';
import { SegmentedControl } from '../src/components/segmented-control/index.ts';
import { Skeleton } from '../src/components/skeleton/index.ts';
import { Sidebar } from '../src/components/sidebar/index.ts';
import { TransferList } from '../src/components/transfer-list/index.ts';
import { Status } from '../src/components/status/index.ts';
import { Stepper } from '../src/components/stepper/index.ts';
import { Tabs } from '../src/components/tabs/index.ts';
import { TagGroup } from '../src/components/tag-group/index.ts';
import { TimelineList } from '../src/components/timeline/index.ts';
import { Toolbar } from '../src/components/toolbar/index.ts';
import { Banner } from '../src/components/banner/index.ts';
import { Block, Sortable } from '../src/components/block/index.ts';
import {
  Blockquote,
  FootnoteList,
  Footnote,
  Heading,
  Highlight,
  Mark,
  Text,
} from '../src/components/typography/index.ts';
import { Breadcrumbs } from '../src/components/breadcrumbs/index.ts';
import { Carousel } from '../src/components/carousel/index.ts';
import { CodeBlock } from '../src/components/code-block/index.ts';
import { ColorPicker } from '../src/components/color-picker/index.ts';
import { DateRangePicker } from '../src/components/date-range-picker/index.ts';
import { Calendar } from '../src/components/calendar/index.ts';
import { Filter } from '../src/components/filter/index.ts';
import { FileInput } from '../src/components/file-trigger/index.ts';
import { Form } from '../src/components/form/index.ts';
import { ListBox } from '../src/components/list-box/index.ts';
import { NavigationTree } from '../src/components/navigation-tree/index.ts';
import { Tree } from '../src/components/tree/index.ts';
import { VideoPlayer } from '../src/components/video-player/index.ts';
import { ContextualHelp } from '../src/components/contextual-help/index.ts';
import { Disclosure } from '../src/components/disclosure/index.ts';
import { Editable } from '../src/components/editable/index.ts';
import { FloatingPanel } from '../src/components/floating-panel/index.ts';
import { GridList } from '../src/components/grid-list/index.ts';
import { InfoState } from '../src/components/info-state/index.ts';
import { Marker } from '../src/components/marker/index.ts';
import { Message } from '../src/components/message/index.ts';
import { MetricsCard } from '../src/components/metrics-card/index.ts';
import { Persona } from '../src/components/persona/index.ts';
import { Tile } from '../src/components/tile/index.ts';
import { Meter } from '../src/components/meter/index.ts';
import { DescriptionList } from '../src/components/description-list/index.ts';
import { Slider } from '../src/components/slider/index.ts';
import { Spinner } from '../src/components/spinner/index.ts';
import { ScrollArea } from '../src/components/scroll-area/index.ts';
import { SearchField } from '../src/components/search-field/index.ts';
import {
  Schedule,
  ScheduleAllDayRow,
  ScheduleHeader,
  ScheduleMonthGrid,
  ScheduleNav,
  ScheduleTitle,
  ScheduleViewSwitcher,
  ScheduleViews,
  ScheduleWeekGrid,
  useSchedule,
} from '../src/components/schedule/index.ts';
import { Select } from '../src/components/select/index.ts';
import { Separator } from '../src/components/separator/index.ts';
import { ToggleButton } from '../src/components/toggle-button/index.ts';
import { Switch } from '../src/components/switch/index.ts';
import { TextArea } from '../src/components/text-area/index.ts';
import { TextField } from '../src/components/text-field/index.ts';
import { TimeField } from '../src/components/time-field/index.ts';
import { TokenField } from '../src/components/token-field/index.ts';
import { Tooltip } from '../src/components/tooltip/index.ts';
import { part } from '../src/lib/part.ts';

/**
 * The gate for `data-rdk-part`.
 *
 * The attribute is written by a helper, but a helper is only a convention until something checks the rendered
 * tree: a part added later with a bare `className='rdk-card__…'` compiles, styles and ships, and nobody notices
 * that the marker is missing until someone is debugging in a browser.
 *
 * The rule is the one the issue states, and it is checked structurally rather than by listing selectors: any
 * element whose class list carries an `rdk-` token that is *not* a modifier (`rdk-button--solid` is a state, not
 * a part) must carry `data-rdk-part`, and the value must be one of the tokens that element actually carries.
 *
 * The value does not have to start with the family name — `Keyboard` renders `.rdk-kbd` and `ToggleButton`
 * renders `.rdk-toggle` beside `.rdk-button` — because the marker mirrors the class, and the class is the truth.
 *
 * Families join `SWEPT` as the sweep reaches them. A family that is not in the list can still mark its parts;
 * the assertion simply does not visit it yet.
 */
const SWEPT: { family: string; render: () => ReactElement }[] = [
  {
    family: 'button',
    render: () => (
      <Button
        startIcon={<span>+</span>}
        endIcon={<span>→</span>}
      >
        Save
      </Button>
    ),
  },
  {
    family: 'card',
    render: () => (
      <Card
        href='/orders/42'
        label='Order 42'
      >
        <Card.Media>
          <img
            src='/x.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Draft'
          title='Order 42'
          description='Three items'
          actions={<button type='button'>⋯</button>}
        />
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>
    ),
  },
  {
    family: 'scroll-area',
    render: () => (
      <ScrollArea style={{ height: 80 }}>
        <div style={{ height: 400 }}>x</div>
      </ScrollArea>
    ),
  },
  { family: 'checkbox', render: () => <Checkbox>Accept</Checkbox> },
  {
    family: 'radio',
    render: () => (
      <RadioGroup aria-label='Pick one'>
        <Radio value='a'>A</Radio>
      </RadioGroup>
    ),
  },
  { family: 'toggle-button', render: () => <ToggleButton>Bold</ToggleButton> },
  { family: 'bubble', render: () => <Bubble>Hello</Bubble> },
  {
    family: 'code-editor',
    render: () => (
      <CodeEditor
        label='Snippet'
        defaultValue='x = 1'
        height={120}
      />
    ),
  },
  {
    family: 'grid',
    render: () => (
      <Grid columns={2}>
        <div>a</div>
        <div>b</div>
      </Grid>
    ),
  },
  { family: 'keyboard', render: () => <Keyboard>⌘K</Keyboard> },
  { family: 'pattern', render: () => <Pattern variant={PATTERN_VARIANTS[0]} /> },
  {
    family: 'select',
    render: () => (
      <Select.Root>
        <Select.Label>Plan</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='solo'>Solo</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    ),
  },
  {
    family: 'combo-box',
    render: () => (
      <ComboBox.Root>
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input placeholder='Start typing' />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            <ComboBox.Item id='a'>Amsterdam</ComboBox.Item>
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    ),
  },
  {
    family: 'search-field',
    render: () => (
      <SearchField.Root>
        <SearchField.Label>Search</SearchField.Label>
        <SearchField.Control placeholder='Invoice ID' />
      </SearchField.Root>
    ),
  },
  {
    family: 'date-picker',
    render: () => (
      <DatePicker.Root>
        <DatePicker.Label>Due date</DatePicker.Label>
        <DatePicker.Group>
          <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
          <DatePicker.Button aria-label='Open calendar' />
        </DatePicker.Group>
      </DatePicker.Root>
    ),
  },
  {
    family: 'datetime-picker',
    render: () => (
      <DateTimePicker.Root>
        <DateTimePicker.Label>Starts at</DateTimePicker.Label>
        <DateTimePicker.Group>
          <DateTimePicker.Input>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.Input>
          <DateTimePicker.Button aria-label='Open calendar' />
        </DateTimePicker.Group>
        <DateTimePicker.Description>Local time.</DateTimePicker.Description>
      </DateTimePicker.Root>
    ),
  },
  {
    family: 'dialog',
    render: () => (
      <Dialog.Trigger defaultOpen>
        <Button emphasis='outline'>Delete</Button>
        <Dialog.Overlay isDismissable>
          <Dialog.Panel role='alertdialog'>
            {({ close }) => (
              <Dialog.Header>
                <Dialog.Title>Delete the order?</Dialog.Title>
                <Dialog.Description>This cannot be undone.</Dialog.Description>
                <button
                  type='button'
                  onClick={close}
                >
                  Cancel
                </button>
              </Dialog.Header>
            )}
          </Dialog.Panel>
        </Dialog.Overlay>
      </Dialog.Trigger>
    ),
  },
  {
    family: 'popover',
    render: () => (
      <Popover.Trigger defaultOpen>
        <Button emphasis='outline'>Filters</Button>
        <Popover.Root>
          <Popover.Panel>
            <Popover.Title>Filters</Popover.Title>
          </Popover.Panel>
        </Popover.Root>
      </Popover.Trigger>
    ),
  },
  {
    family: 'menu',
    render: () => (
      <Menu.Trigger defaultOpen>
        <Button emphasis='outline'>Actions</Button>
        <Menu.Popover>
          <Menu.Root>
            <Menu.Section aria-label='Actions'>
              <Menu.Item
                id='rename'
                shortcut='R'
              >
                Rename
              </Menu.Item>
            </Menu.Section>
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>
    ),
  },
  {
    family: 'tooltip',
    render: () => (
      <Tooltip.Trigger defaultOpen>
        <Button emphasis='outline'>Hover me</Button>
        <Tooltip.Root>The order is locked.</Tooltip.Root>
      </Tooltip.Trigger>
    ),
  },
  {
    family: 'text-field',
    render: () => (
      <TextField.Root>
        <TextField.Label>Name</TextField.Label>
        <TextField.Group>
          <TextField.Control />
          <TextField.Clear />
        </TextField.Group>
        <TextField.Description>As it appears on the order.</TextField.Description>
      </TextField.Root>
    ),
  },
  {
    family: 'text-area',
    render: () => (
      <TextArea.Root>
        <TextArea.Label>Notes</TextArea.Label>
        <TextArea.Control />
      </TextArea.Root>
    ),
  },
  {
    family: 'number-field',
    render: () => (
      <NumberField.Root defaultValue={1}>
        <NumberField.Label>Quantity</NumberField.Label>
        <NumberField.Group>
          <NumberField.Input />
          <NumberField.Increment />
          <NumberField.Decrement />
        </NumberField.Group>
      </NumberField.Root>
    ),
  },
  {
    family: 'date-field',
    render: () => (
      <DateField.Root>
        <DateField.Label>Ship date</DateField.Label>
        <DateField.Group>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        </DateField.Group>
      </DateField.Root>
    ),
  },
  {
    family: 'time-field',
    render: () => (
      <TimeField.Root>
        <TimeField.Label>Cut-off</TimeField.Label>
        <TimeField.Group>
          <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        </TimeField.Group>
      </TimeField.Root>
    ),
  },
  { family: 'scroll-field', render: () => <ScrollField label='Seats' /> },
  {
    family: 'token-field',
    render: () => (
      <TokenField.Root>
        <TokenField.Label>Tags</TokenField.Label>
        <TokenField.Input>{() => <span />}</TokenField.Input>
      </TokenField.Root>
    ),
  },
  { family: 'switch', render: () => <Switch>Dark mode</Switch> },
  {
    family: 'slider',
    render: () => (
      <Slider.Root defaultValue={50}>
        <Slider.Label>Volume</Slider.Label>
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
        <Slider.Output />
      </Slider.Root>
    ),
  },
  { family: 'link', render: () => <Link href='/docs'>Read the docs</Link> },
  { family: 'close-button', render: () => <CloseButton /> },
  { family: 'spinner', render: () => <Spinner /> },
  { family: 'skeleton', render: () => <Skeleton /> },
  { family: 'badge', render: () => <Badge>New</Badge> },
  {
    family: 'avatar',
    render: () => (
      <Avatar.Root>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
    ),
  },
  {
    family: 'pagination',
    render: () => (
      <Pagination.Root
        page={2}
        pageCount={10}
        onPageChange={() => {}}
      />
    ),
  },
  {
    family: 'tabs',
    render: () => (
      <Tabs.Root defaultSelectedKey='a'>
        <Tabs.List aria-label='Sections'>
          <Tabs.Tab id='a'>Overview</Tabs.Tab>
          <Tabs.Tab id='b'>Activity</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='a'>Body</Tabs.Panel>
      </Tabs.Root>
    ),
  },
  {
    family: 'stepper',
    render: () => (
      <Stepper label='Checkout'>
        <Stepper.Step
          status='complete'
          title='Cart'
        />
        <Stepper.Step
          status='current'
          title='Address'
        />
      </Stepper>
    ),
  },
  {
    family: 'timeline',
    render: () => (
      <TimelineList.Root>
        <TimelineList.Item
          title='Created'
          time='09:00'
        />
        <TimelineList.Item
          title='Shipped'
          time='12:30'
        />
      </TimelineList.Root>
    ),
  },
  {
    family: 'tag-group',
    render: () => (
      <TagGroup.Root
        aria-label='Tags'
        selectionMode='multiple'
      >
        <TagGroup.List>
          <TagGroup.Tag id='a'>Urgent</TagGroup.Tag>
          <TagGroup.Tag id='b'>Retail</TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>
    ),
  },
  {
    family: 'description-list',
    render: () => (
      <DescriptionList.Root>
        <DescriptionList.Item term='Order'>#1042</DescriptionList.Item>
        <DescriptionList.Item term='Total'>€48.00</DescriptionList.Item>
      </DescriptionList.Root>
    ),
  },
  {
    family: 'segmented-control',
    render: () => (
      <SegmentedControl.Root
        aria-label='Range'
        defaultSelectedKeys={['day']}
      >
        <SegmentedControl.Item id='day'>Day</SegmentedControl.Item>
        <SegmentedControl.Item id='week'>Week</SegmentedControl.Item>
      </SegmentedControl.Root>
    ),
  },
  {
    family: 'toolbar',
    render: () => (
      <Toolbar.Root aria-label='Actions'>
        <Toolbar.Group>
          <Button emphasis='ghost'>Bold</Button>
        </Toolbar.Group>
      </Toolbar.Root>
    ),
  },
  { family: 'status', render: () => <Status tone='success'>Live</Status> },
  {
    family: 'meter',
    render: () => (
      <Meter
        label='Storage'
        value={40}
      />
    ),
  },
  {
    family: 'progress-bar',
    render: () => (
      <ProgressBar
        label='Uploading'
        value={40}
      />
    ),
  },
  {
    family: 'rating',
    render: () => (
      <Rating
        label='Rating'
        defaultValue={3}
      />
    ),
  },
  {
    family: 'pin-input',
    render: () => (
      <PinInput
        length={4}
        aria-label='Code'
      />
    ),
  },
  { family: 'heading', render: () => <Heading level={2}>Orders</Heading> },
  { family: 'text', render: () => <Text>Body copy.</Text> },
  { family: 'blockquote', render: () => <Blockquote>Quoted.</Blockquote> },
  { family: 'mark', render: () => <Mark>Highlighted</Mark> },
  {
    family: 'highlight',
    render: () => (
      <Highlight
        text='three of eight'
        query='eight'
      />
    ),
  },
  { family: 'footnote', render: () => <Footnote id='n1'>Source.</Footnote> },
  {
    family: 'footnote-list',
    render: () => <FootnoteList items={[{ id: 'n1', content: 'Source.' }]} />,
  },
  {
    family: 'code-block',
    render: () => (
      <CodeBlock
        code='const x = 1;'
        language='ts'
      />
    ),
  },
  { family: 'message', render: () => <Message>Saved to drafts.</Message> },
  { family: 'tile', render: () => <Tile title='Orders' /> },
  { family: 'persona', render: () => <Persona name='Ada Lovelace' /> },
  {
    family: 'breadcrumbs',
    render: () => (
      <Breadcrumbs.Root>
        <Breadcrumbs.Item>Home</Breadcrumbs.Item>
        <Breadcrumbs.Item>Orders</Breadcrumbs.Item>
      </Breadcrumbs.Root>
    ),
  },
  {
    family: 'carousel',
    render: () => (
      <Carousel label='Featured'>
        <div>One</div>
      </Carousel>
    ),
  },
  { family: 'marker', render: () => <Marker>12</Marker> },
  {
    family: 'contextual-help',
    render: () => <ContextualHelp title='What is this?'>An explanation.</ContextualHelp>,
  },
  {
    family: 'disclosure',
    render: () => (
      <Disclosure.Root>
        <Disclosure.Trigger>Details</Disclosure.Trigger>
        <Disclosure.Panel>Body</Disclosure.Panel>
      </Disclosure.Root>
    ),
  },
  {
    family: 'editable',
    render: () => (
      <Editable defaultValue='Order 42'>
        <Editable.Input />
      </Editable>
    ),
  },
  {
    family: 'floating-panel',
    render: () => (
      <FloatingPanel title='Notes'>
        <div>Body</div>
      </FloatingPanel>
    ),
  },
  {
    family: 'grid-list',
    render: () => (
      <GridList.Root aria-label='Items'>
        <GridList.Item id='a'>A</GridList.Item>
      </GridList.Root>
    ),
  },
  { family: 'info-state', render: () => <InfoState title='Nothing here' /> },
  {
    family: 'metrics-card',
    render: () => (
      <MetricsCard
        label='Revenue'
        value='€12,480'
      />
    ),
  },
  { family: 'banner', render: () => <Banner>Payment failed.</Banner> },
  {
    family: 'block',
    render: () => (
      <Sortable ids={['one']}>
        <Block.Root id='one'>A block</Block.Root>
      </Sortable>
    ),
  },
  {
    family: 'attachment',
    render: () => (
      <Attachment
        name='invoice.pdf'
        meta='PDF · 2.4 MB'
        state='done'
      />
    ),
  },
  { family: 'speech-input', render: () => <SpeechInput aria-label='Dictate' /> },
  { family: 'timer', render: () => <Timer duration={90} /> },
  { family: 'prompt-input', render: () => <PromptInput onSubmit={() => {}} /> },
  {
    family: 'tags-input',
    render: () => (
      <TagsInput
        label='Tags'
        defaultValue={['urgent']}
      />
    ),
  },
  {
    family: 'message-scroller',
    render: () => (
      <MessageScroller>
        <MessageScroller.Item>Hello</MessageScroller.Item>
        <MessageScroller.Item>Hi</MessageScroller.Item>
      </MessageScroller>
    ),
  },
  {
    family: 'masonry',
    render: () => (
      <Masonry columns={2}>
        <MasonryItem>One</MasonryItem>
        <MasonryItem>Two</MasonryItem>
      </Masonry>
    ),
  },
  { family: 'qr-code', render: () => <QRCode value='https://redrick.dev' /> },
  { family: 'theme-toggle', render: () => <ThemeToggle storageKey='spec-theme' /> },
  {
    family: 'split-button',
    render: () => (
      <SplitButton
        label='Save'
        items={[{ id: 'save-as', label: 'Save as…' }]}
        onItemAction={() => {}}
      />
    ),
  },
  {
    family: 'split-view',
    render: () => (
      <SplitView label='Editor'>
        <div>Left</div>
        <div>Right</div>
      </SplitView>
    ),
  },
  {
    family: 'speed-dial',
    render: () => (
      <SpeedDial
        label='Create'
        actions={[{ id: 'new', label: 'New order', icon: <span /> }]}
      />
    ),
  },
  {
    family: 'action-overlay',
    render: () => (
      <ActionOverlay.Root>
        <span>Media</span>
        <ActionOverlay.Actions>
          <Button size='sm'>Edit</Button>
        </ActionOverlay.Actions>
      </ActionOverlay.Root>
    ),
  },
  {
    family: 'action-button',
    render: () => (
      <ActionButton
        label='Compose'
        icon={<span />}
      />
    ),
  },
  {
    family: 'marquee',
    render: () => (
      <Marquee>
        <span>Shipping is free over €50</span>
      </Marquee>
    ),
  },
  {
    family: 'sheet',
    render: () => (
      <Sheet.Trigger defaultOpen>
        <Button emphasis='outline'>Open</Button>
        <Sheet.Panel>
          <div>Sheet body</div>
        </Sheet.Panel>
      </Sheet.Trigger>
    ),
  },
  {
    family: 'side-peek',
    render: () => (
      <SidePeek.Root
        defaultOpen
        defaultActiveItem='a'
      >
        <SidePeek.Trigger itemKey='a'>Open peek</SidePeek.Trigger>
        <SidePeek.Panel
          title='Peek'
          description='Detail'
          actions={<Button size='sm'>Approve</Button>}
        >
          <div>Peek body</div>
        </SidePeek.Panel>
      </SidePeek.Root>
    ),
  },
  {
    family: 'list-box',
    render: () => (
      <ListBox.Root
        aria-label='Items'
        selectionMode='single'
      >
        <ListBox.Item id='a'>Alpha</ListBox.Item>
        <ListBox.Item id='b'>Beta</ListBox.Item>
      </ListBox.Root>
    ),
  },
  {
    family: 'tree',
    render: () => (
      <Tree.Root aria-label='Files'>
        <Tree.Item
          id='src'
          textValue='src'
        >
          <Tree.ItemContent>src</Tree.ItemContent>
          <Tree.Item
            id='index'
            textValue='index.ts'
          >
            <Tree.ItemContent>index.ts</Tree.ItemContent>
          </Tree.Item>
        </Tree.Item>
      </Tree.Root>
    ),
  },
  {
    family: 'navigation-tree',
    render: () => (
      <NavigationTree.Root aria-label='Sections'>
        <NavigationTree.Item
          id='docs'
          textValue='Docs'
        >
          <NavigationTree.ItemContent>Docs</NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Root>
    ),
  },
  {
    family: 'calendar',
    render: () => (
      <Calendar.Root aria-label='Date'>
        <Calendar.Header>
          <Calendar.NavButton direction='previous' />
          <Calendar.Heading />
          <Calendar.NavButton direction='next' />
        </Calendar.Header>
        <Calendar.Grid>
          <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
          <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Root>
    ),
  },
  {
    family: 'file-trigger',
    render: () => (
      <FileInput
        label='Attachments'
        onSelect={() => {}}
      />
    ),
  },
  {
    family: 'form',
    render: () => (
      <Form.Root aria-label='Settings'>
        <div>Fields</div>
        <Form.Actions>
          <Button>Save</Button>
        </Form.Actions>
      </Form.Root>
    ),
  },
  {
    family: 'video-player',
    render: () => (
      <VideoPlayer
        src='/clip.mp4'
        aria-label='Product tour'
      />
    ),
  },
  {
    family: 'agent',
    render: () => (
      <Agent
        name='Researcher'
        tools={[{ id: 'search', name: 'search', description: 'Web search' }]}
      />
    ),
  },
  {
    family: 'artifact',
    render: () => (
      <Artifact title='invoice-1042.html'>
        <div>Preview</div>
      </Artifact>
    ),
  },
  {
    family: 'audio-player',
    render: () => (
      <AudioPlayer
        src='/clip.mp3'
        aria-label='Voicemail'
      />
    ),
  },
  {
    family: 'canvas-node',
    render: () => (
      <CanvasNode.Root>
        <CanvasNode.Kicker>Step 1</CanvasNode.Kicker>
        <CanvasNode.Title>Ingest</CanvasNode.Title>
        <CanvasNode.Meta>2 files</CanvasNode.Meta>
        <CanvasNode.Status>Done</CanvasNode.Status>
        <CanvasNode.Footer>Done</CanvasNode.Footer>
      </CanvasNode.Root>
    ),
  },
  {
    family: 'clipboard',
    render: () => (
      <ClipboardButton
        value='rdk_9f2c'
        aria-label='Copy key'
      />
    ),
  },
  {
    family: 'comment',
    render: () => (
      <Comment author={{ name: 'Ada Lovelace' }}>
        <p>Looks right.</p>
      </Comment>
    ),
  },
  {
    family: 'commit',
    render: () => (
      <Commit
        message='fix(site): the drawer opens'
        hash='66c9a8c'
        author={{ name: 'Patrick Tabarelli' }}
        date={new Date('2026-12-17T09:00:00Z')}
      />
    ),
  },
  {
    family: 'credit-card',
    render: () => (
      <CreditCard
        number='4242 4242 4242 4242'
        expiry='12/29'
        holder='P. TABARELLI'
      />
    ),
  },
  {
    family: 'app-shell',
    render: () => (
      <AppShell.Root>
        <AppShell.Header>Redrick</AppShell.Header>
        <AppShell.Content>Body</AppShell.Content>
      </AppShell.Root>
    ),
  },
  {
    family: 'range-calendar',
    render: () => (
      <RangeCalendar.Root aria-label='Stay'>
        <RangeCalendar.Header>
          <RangeCalendar.NavButton direction='previous' />
          <RangeCalendar.Heading />
          <RangeCalendar.NavButton direction='next' />
        </RangeCalendar.Header>
        <RangeCalendar.Grid>
          <RangeCalendar.GridHeader>
            {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
          </RangeCalendar.GridHeader>
          <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
        </RangeCalendar.Grid>
      </RangeCalendar.Root>
    ),
  },
  {
    family: 'trace',
    render: () => (
      <Trace summary='Two steps'>
        <TraceItem title='Search the web'>Results</TraceItem>
      </Trace>
    ),
  },
  {
    family: 'page',
    render: () => (
      <Page.Root>
        <Page.Header
          title='Orders'
          description='Everything placed this week.'
        />
        <Page.Content>Rows</Page.Content>
      </Page.Root>
    ),
  },
  {
    family: 'table',
    render: () => (
      <Table.Root aria-label='Orders'>
        <Table.Header>
          <Table.Column isRowHeader>Order</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>#1042</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>1 of 1</Table.Footer>
      </Table.Root>
    ),
  },
  {
    family: 'color-picker',
    render: () => (
      <ColorPicker.Root defaultValue='#b3232d'>
        <ColorPicker.Label>Accent</ColorPicker.Label>
        <ColorPicker.Trigger />
        <ColorPicker.Popover>
          <ColorPicker.Area>
            <ColorPicker.Thumb />
          </ColorPicker.Area>
          <ColorPicker.Slider channel='alpha'>
            <ColorPicker.SliderTrack />
          </ColorPicker.Slider>
          <ColorPicker.Field>
            <ColorPicker.FieldInput />
          </ColorPicker.Field>
          <ColorPicker.SwatchPicker aria-label='Presets'>
            <ColorPicker.SwatchPickerItem color='#b3232d' />
          </ColorPicker.SwatchPicker>
        </ColorPicker.Popover>
      </ColorPicker.Root>
    ),
  },
  {
    family: 'date-range-picker',
    render: () => (
      <DateRangePicker.Root>
        <DateRangePicker.Label>Stay</DateRangePicker.Label>
        <DateRangePicker.Group>
          <DateRangePicker.StartInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.StartInput>
          <DateRangePicker.EndInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.EndInput>
          <DateRangePicker.Button aria-label='Choose dates' />
        </DateRangePicker.Group>
        <DateRangePicker.Description>Two nights.</DateRangePicker.Description>
      </DateRangePicker.Root>
    ),
  },
  {
    family: 'sidebar',
    render: () => (
      <Sidebar.Root aria-label='Main'>
        <Sidebar.Section label='Orders'>
          <Sidebar.Item
            href='/orders'
            label='All orders'
          />
          <Sidebar.Group label='Reports'>
            <Sidebar.Item
              href='/orders/daily'
              label='Daily'
            />
          </Sidebar.Group>
        </Sidebar.Section>
        <Sidebar.Footer>v0.20.1</Sidebar.Footer>
      </Sidebar.Root>
    ),
  },
  {
    family: 'transfer-list',
    render: () => (
      <TransferList
        items={[
          { id: 'a', label: 'Amsterdam', description: 'North' },
          { id: 'b', label: 'Berlin' },
        ]}
        defaultTargetKeys={['a', 'b']}
      >
        <TransferList.Panel
          side='source'
          title='Available'
        />
        <TransferList.Rail />
        <TransferList.Panel
          side='target'
          title='Chosen'
        />
      </TransferList>
    ),
  },
  {
    family: 'schedule',
    render: () => {
      const MonthSpecimen = () => {
        const schedule = useSchedule({
          events: [
            {
              id: '1',
              title: 'Standup',
              start: new Date('2026-12-17T09:00:00Z'),
              end: new Date('2026-12-17T09:15:00Z'),
              meta: 'Room 2',
            },
            {
              id: '2',
              title: 'Company offsite',
              start: new Date('2026-12-17T00:00:00Z'),
              end: new Date('2026-12-18T00:00:00Z'),
              allDay: true,
            },
            // Five on one day, so the cell has to fold: that is the only way `__more` and `__dot-more` render.
            ...['Review', 'Retro', 'Demo', 'Planning', 'Sync'].map((title, index) => ({
              id: `extra-${index}`,
              title,
              start: new Date(`2026-12-16T${String(9 + index * 2).padStart(2, '0')}:00:00Z`),
              end: new Date(`2026-12-16T${String(9 + index * 2).padStart(2, '0')}:30:00Z`),
            })),
          ],
          defaultAnchor: new Date('2026-12-17T12:00:00Z'),
          defaultView: 'month',
        });

        return (
          <Schedule schedule={schedule}>
            <ScheduleHeader>
              <ScheduleTitle>December</ScheduleTitle>
              <ScheduleViewSwitcher />
              {/* No children: the nav draws its own step, today and chevron. */}
              <ScheduleNav />
            </ScheduleHeader>
            <ScheduleAllDayRow />
            <ScheduleMonthGrid maxPerDay={3} />
          </Schedule>
        );
      };

      return <MonthSpecimen />;
    },
  },
  {
    family: 'schedule-week',
    render: () => {
      const WeekSpecimen = () => {
        const schedule = useSchedule({
          events: [
            {
              id: '1',
              title: 'Standup',
              start: new Date('2026-12-17T09:00:00Z'),
              end: new Date('2026-12-17T09:15:00Z'),
              meta: 'Room 2',
            },
          ],
          defaultAnchor: new Date('2026-12-17T12:00:00Z'),
          defaultView: 'week',
        });

        return (
          <Schedule schedule={schedule}>
            <ScheduleWeekGrid />
            <ScheduleViews />
          </Schedule>
        );
      };

      return <WeekSpecimen />;
    },
  },
  { family: 'separator', render: () => <Separator /> },
  {
    family: 'filter',
    render: () => (
      <Filter.Root
        fields={[
          { id: 'title', label: 'Title', type: 'string' },
          {
            id: 'status',
            label: 'Status',
            type: 'select',
            options: [{ id: 'open', label: 'Open' }],
          },
        ]}
        value={{
          combinator: 'and',
          rules: [
            { field: 'title', operator: 'contains', value: 'report' },
            { field: 'status', operator: 'is', value: 'open' },
          ],
        }}
      >
        <Filter.Bar />
        <Filter.Group>
          <Filter.Rule>
            <Filter.Field />
            <Filter.Operator />
            <Filter.Value />
            <Filter.RemoveRule />
          </Filter.Rule>
          <Filter.AddRule />
        </Filter.Group>
      </Filter.Root>
    ),
  },
];

// Underscores matter: `rdk-card__header` is a part, `rdk-card--solid` is a state. The earlier version of this
// regex left `__` out and silently skipped every part, so the gate was passing on roots alone.
const isPartToken = (name: string): boolean => /^rdk-[a-z0-9_-]+$/.test(name) && !name.includes('--');

describe('every part says which part it is', () => {
  it('the helper emits the class and the marker from one token', () => {
    expect(part('rdk-card__header')).toEqual({ className: 'rdk-card__header', 'data-rdk-part': 'card__header' });
    expect(part('rdk-card', 'mine')).toEqual({ className: 'rdk-card mine', 'data-rdk-part': 'card' });
  });

  const walk = (family: string) => {
    const unmarked: string[] = [];
    let markedCount = 0;

    // Portalled parts (dialog, popover, menu, tooltip, toast) mount under <body>, not inside the render
    // container, so the walk starts at the document body.
    for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
      const tokens = [...element.classList].filter(isPartToken);
      if (!tokens.length) continue;

      const marked = element.getAttribute('data-rdk-part');
      if (!marked) {
        unmarked.push(`${tokens.join(' ')} <${element.tagName.toLowerCase()}>`);
        continue;
      }
      markedCount += 1;
      // The value has to name a token the element actually carries; a marker pointing at another family is a
      // marker that lies about the element.
      expect(tokens.map((token) => token.replace(/^rdk-/, ''))).toContain(marked);
    }

    expect(unmarked, `unmarked parts in ${family}`).toEqual([]);
    expect(markedCount, `${family} rendered no marked part`).toBeGreaterThan(0);
  };

  it.each(SWEPT)('$family: no part is marked with a class alone', ({ family, render: view }) => {
    render(view());
    walk(family);
  });

  /*
   * The overlays that the fixtures cannot open from props. `ColorPicker.Root` owns its open state and takes no
   * `isOpen`, so the only way to reach the ten parts inside its popover is to press the trigger — which is also the
   * only way a person reaches them.
   */
  it('color-picker: the parts inside the popover are marked too', () => {
    render(
      <ColorPicker.Root defaultValue='#b3232d'>
        <ColorPicker.Label>Accent</ColorPicker.Label>
        <ColorPicker.Trigger />
        <ColorPicker.Popover>
          <ColorPicker.Area>
            <ColorPicker.Thumb />
          </ColorPicker.Area>
          <ColorPicker.Slider channel='alpha'>
            <ColorPicker.SliderTrack />
          </ColorPicker.Slider>
          <ColorPicker.Field>
            <ColorPicker.FieldInput />
          </ColorPicker.Field>
          <ColorPicker.SwatchPicker aria-label='Presets'>
            <ColorPicker.SwatchPickerItem color='#b3232d' />
          </ColorPicker.SwatchPicker>
        </ColorPicker.Popover>
      </ColorPicker.Root>,
    );

    fireEvent.click(document.querySelector('[data-rdk-part="color__trigger"]')!);
    // A closed picker renders three parts; the popover holds the other ten. If the click stops opening it, this
    // number is what notices — `walk` alone would pass on the three outside.
    expect(document.querySelectorAll('[data-rdk-part]').length).toBeGreaterThanOrEqual(10);
    walk('color-picker');
  });
});
