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
  data: 'Data',
  feedback: 'Feedback',
  overlays: 'Overlays',
  navigation: 'Navigation',
};

const QUOTES = [
  { client: 'Condominio Querceta', amount: '€ 9.880,00', state: 'In revisione' },
  { client: 'Le Magnolie', amount: '€ 12.450,50', state: 'Firmato' },
  { client: 'Villa San Gervaso', amount: '€ 3.204,00', state: 'Scaduto' },
];

const CalendarBody = () => (
  <>
    <Calendar.Header>
      <Calendar.NavButton
        direction='previous'
        aria-label='Mese precedente'
      />
      <Calendar.Heading />
      <Calendar.NavButton
        direction='next'
        aria-label='Mese successivo'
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
        aria-label='Mese precedente'
      />
      <RangeCalendar.Heading />
      <RangeCalendar.NavButton
        direction='next'
        aria-label='Mese successivo'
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
        <Button>Invia preventivo</Button>
        <Button emphasis='outline'>Salva bozza</Button>
        <Button emphasis='ghost'>Annulla</Button>
        <Button isDisabled>Inviato</Button>
      </div>
    ),
  },
  {
    id: 'toggle-button',
    category: 'actions',
    demo: (
      <ToggleButtonGroup
        selectionMode='single'
        aria-label='Stato del preventivo'
        defaultSelectedKeys={['review']}
      >
        <ToggleButton id='review'>In revisione</ToggleButton>
        <ToggleButton id='signed'>Firmati</ToggleButton>
        <ToggleButton id='expired'>Scaduti</ToggleButton>
      </ToggleButtonGroup>
    ),
  },
  {
    id: 'link',
    category: 'actions',
    demo: (
      <div className='demo-stack'>
        <Link href='#'>Vedi il preventivo completo</Link>
        <Link href='#'>Apri la visura catastale (PDF, 240 kB)</Link>
      </div>
    ),
  },
  {
    id: 'file-trigger',
    category: 'actions',
    demo: (
      <FileTrigger onSelect={() => {}}>
        <Button emphasis='outline'>Allega il computo metrico</Button>
      </FileTrigger>
    ),
  },
  {
    id: 'toolbar',
    category: 'actions',
    demo: (
      <Toolbar.Root aria-label='Azioni di progetto'>
        <Toolbar.Group>
          <Button emphasis='ghost'>Modifica</Button>
          <Button emphasis='ghost'>Duplica</Button>
          <Button emphasis='ghost'>Archivia</Button>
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
        <Text size='body-sm' tone='muted'>Cerca un preventivo</Text>
      </div>
    ),
  },
  {
    id: 'text-field',
    category: 'forms',
    demo: (
      <div className='demo-stack'>
        <TextField.Root defaultValue='Immobiliare Fiorentina S.r.l.'>
          <TextField.Label>Ragione sociale</TextField.Label>
          <TextField.Control />
          <TextField.Description>Come compare in fattura e sul contratto.</TextField.Description>
        </TextField.Root>
        <TextField.Root
          defaultValue='061234567'
          isInvalid
        >
          <TextField.Label>Partita IVA</TextField.Label>
          <TextField.Control />
          <TextField.Error>La partita IVA deve avere 11 cifre: ne hai inserite 9.</TextField.Error>
        </TextField.Root>
      </div>
    ),
  },
  {
    id: 'text-area',
    category: 'forms',
    demo: (
      <TextArea.Root
        defaultValue='Accesso dal cortile interno, citofono al numero 7. Il ponteggio va montato dopo le 8:30.'
        maxLength={400}
      >
        <TextArea.Label>Note per il cantiere</TextArea.Label>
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
        <Checkbox defaultSelected>Acconsento al trattamento dei dati per il preventivo.</Checkbox>
        <Checkbox>Invia un promemoria il giorno prima del sopralluogo</Checkbox>
        <Checkbox isDisabled>Firma digitale già registrata</Checkbox>
      </div>
    ),
  },
  {
    id: 'radio',
    category: 'forms',
    demo: (
      <RadioGroup
        aria-label='Modalità di pagamento'
        defaultValue='bank'
      >
        <Radio value='bank'>Bonifico bancario a 30 giorni dalla firma</Radio>
        <Radio value='cash'>Rimessa diretta in cantiere</Radio>
      </RadioGroup>
    ),
  },
  {
    id: 'switch',
    category: 'forms',
    demo: (
      <div className='demo-stack'>
        <Switch defaultSelected>Invia un promemoria il giorno prima del sopralluogo</Switch>
        <Switch>Riassumi i preventivi aperti ogni lunedì mattina</Switch>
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
        aria-label='Acconto richiesto'
      >
        <Slider.Label>Acconto richiesto</Slider.Label>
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
          <TextField.Label>Nome del progetto</TextField.Label>
          <TextField.Control />
        </TextField.Root>
        <Form.Actions>
          <Button
            type='submit'
            size='sm'
          >
            Emetti il preventivo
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
        <Select.Label>Tipo di intervento</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='facade'>Ristrutturazione facciata</Select.Item>
            <Select.Item id='roof'>Impermeabilizzazione lastrico</Select.Item>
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
        <ComboBox.Label>Comune del cantiere</ComboBox.Label>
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
        label='Cerca'
        placeholder='Committente o numero di preventivo'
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
        <NumberField.Label>Unità immobiliari</NumberField.Label>
        <NumberField.Group>
          <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
          <NumberField.Input />
          <NumberField.Increment slot='increment'>+</NumberField.Increment>
        </NumberField.Group>
        <NumberField.Description>Serve per calcolare la quota per unità.</NumberField.Description>
      </NumberField.Root>
    ),
  },
  {
    id: 'token-field',
    category: 'forms',
    demo: (
      <TokenField.Root
        aria-label='Assegnatari del preventivo'
        defaultValue={new TokenFieldValue([{ type: 'token', text: 'Marta Bellini' }, { type: 'token', text: 'Gianni Ferretti' }])}
      >
        <TokenField.Label>Assegnatari</TokenField.Label>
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
        <ColorPicker.Label>Colore dell’etichetta</ColorPicker.Label>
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
        <DateField.Label>Data del sopralluogo</DateField.Label>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Description>Il tecnico conferma entro 48 ore.</DateField.Description>
      </DateField.Root>
    ),
  },
  {
    id: 'time-field',
    category: 'dates',
    demo: (
      <TimeField.Root defaultValue={parseTime('08:30')}>
        <TimeField.Label>Orario di accesso al cantiere</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        <TimeField.Description>Il portone resta aperto fino alle 12:30.</TimeField.Description>
      </TimeField.Root>
    ),
  },
  {
    id: 'date-picker',
    category: 'dates',
    demo: (
      <DatePicker.Root defaultValue={parseDate('2026-12-18')}>
        <DatePicker.Label>Data del sopralluogo</DatePicker.Label>
        <DatePicker.Group>
          <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
          <DatePicker.Button aria-label='Apri il calendario' />
        </DatePicker.Group>
      </DatePicker.Root>
    ),
  },
  {
    id: 'date-range-picker',
    category: 'dates',
    demo: (
      <DateRangePicker.Root defaultValue={{ start: parseDate('2026-12-15'), end: parseDate('2026-12-19') }}>
        <DateRangePicker.Label>Periodo di consegna dei lavori</DateRangePicker.Label>
        <DateRangePicker.Group>
          <DateRangePicker.StartInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.StartInput>
          <span className='rdk-daterange__separator'>–</span>
          <DateRangePicker.EndInput>
            {(segment) => <DateRangePicker.Segment segment={segment} />}
          </DateRangePicker.EndInput>
          <DateRangePicker.Button aria-label='Apri il calendario' />
        </DateRangePicker.Group>
      </DateRangePicker.Root>
    ),
  },
  {
    id: 'calendar',
    category: 'dates',
    demo: (
      <Calendar.Root
        aria-label='Data del sopralluogo'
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
        aria-label='Periodo di consegna dei lavori'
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
      <Table.Root aria-label='Preventivi del mese'>
        <Table.Header>
          <Table.Column isRowHeader>Committente</Table.Column>
          <Table.Column>Importo</Table.Column>
          <Table.Column>Stato</Table.Column>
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
      <ListBox.Root aria-label='Preventivi aperti'>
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
        aria-label='Documenti del cantiere'
        selectionMode='single'
      >
        {['Sopralluogo', 'Offerta', 'Firma'].map((doc, index) => (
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
      <TagGroup.Root aria-label='Stati della pratica'>
        <TagGroup.List>
          <TagGroup.Tag tone='accent'>In revisione</TagGroup.Tag>
          <TagGroup.Tag tone='success'>Firmato</TagGroup.Tag>
          <TagGroup.Tag tone='danger'>Scaduto</TagGroup.Tag>
          <TagGroup.Tag tone='warning'>Da sollecitare</TagGroup.Tag>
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
        label='Lavori completati'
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
        label='Budget impegnato'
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
        <Text size='title-sm' as='strong'>Lavori eseguiti</Text>
        <Separator />
        <Text size='body-sm' tone='muted'>Ponteggio montato e facciata sud rasata.</Text>
      </div>
    ),
  },
  {
    id: 'banner',
    category: 'feedback',
    demo: (
      <Banner
        tone='warning'
        title='3 preventivi in attesa di firma'
        action={<Button emphasis='outline'>Sollecita i clienti</Button>}
      >
        Il più vecchio è fermo da dodici giorni: Condominio Le Magnolie, € 12.450,50.
      </Banner>
    ),
  },
  {
    id: 'toast',
    category: 'feedback',
    demo: (
      <div className='demo-stack'>
        <Text size='body-sm' tone='muted'>Il toast compare nell’angolo dello studio.</Text>
        <Button
          emphasis='outline'
          onPress={() => studioToasts.add({ title: 'Preventivo inviato', tone: 'success' })}
        >
          Mostra un toast
        </Button>
      </div>
    ),
  },
  {
    id: 'spinner',
    category: 'feedback',
    demo: (
      <div className='demo-row'>
        <Spinner aria-label='Caricamento dei preventivi' />
        <Text size='body-sm' tone='muted'>Caricamento dei preventivi…</Text>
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
        <Button emphasis='outline'>Elimina la bozza</Button>
        <Dialog.Overlay isDismissable>
          <Dialog.Panel role='alertdialog'>
            {({ close }) => (
              <>
                <Dialog.Title>Eliminare la bozza?</Dialog.Title>
                <Dialog.Description>
                  La bozza del preventivo verrà eliminata insieme alle voci di spesa.
                </Dialog.Description>
                <Dialog.Footer>
                  <Button emphasis='ghost' onPress={close}>Tieni la bozza</Button>
                  <Button tone='danger' onPress={close}>Elimina</Button>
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
        <Button emphasis='outline'>Filtri</Button>
        <Sheet.Overlay isDismissable side='right'>
          <Sheet.Panel>
            {({ close }) => (
              <>
                <Sheet.Header>
                  <Sheet.Title>Filtri sui preventivi</Sheet.Title>
                  <Sheet.Close aria-label='Chiudi' onPress={close}>×</Sheet.Close>
                </Sheet.Header>
                <div className='demo-stack'>
                  <Checkbox defaultSelected>Solo in revisione</Checkbox>
                  <Checkbox>Assegnati a me</Checkbox>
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
        <Button emphasis='outline'>Filtri</Button>
        <Popover.Root>
          <Popover.Panel>
            <Popover.Title>Filtri sui preventivi</Popover.Title>
            <div className='demo-stack'>
              <Checkbox defaultSelected>Solo in revisione</Checkbox>
              <Checkbox>Assegnati a me</Checkbox>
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
        <Button emphasis='outline'>Totale IVA inclusa</Button>
        <Tooltip.Root>€ 9.880,00 più IVA al 10%: € 10.868,00</Tooltip.Root>
      </Tooltip.Trigger>
    ),
  },
  {
    id: 'menu',
    category: 'overlays',
    demo: (
      <Menu.Trigger>
        <Button emphasis='outline'>Azioni sul preventivo</Button>
        <Menu.Popover>
          <Menu.Root>
            <Menu.Item id='open'>Apri il preventivo</Menu.Item>
            <Menu.Item id='duplicate'>Duplica per un altro condominio</Menu.Item>
            <Menu.Separator />
            <Menu.Item id='delete' emphasis='danger'>Elimina la bozza</Menu.Item>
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
          <Breadcrumbs.Link href='#'>Preventivi</Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href='#'>Condominio Querceta</Breadcrumbs.Link>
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
        <Tabs.List aria-label='Sezioni del preventivo'>
          <Tabs.Tab id='quote'>Preventivo</Tabs.Tab>
          <Tabs.Tab id='items'>Voci di spesa</Tabs.Tab>
          <Tabs.Tab id='history'>Cronologia</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='quote'>Ristrutturazione della facciata, 42 unità immobiliari.</Tabs.Panel>
        <Tabs.Panel id='items'>Ponteggio, rasatura e tinteggiatura.</Tabs.Panel>
        <Tabs.Panel id='history'>Bozza creata il 4 marzo, inviata il 6.</Tabs.Panel>
      </Tabs.Root>
    ),
  },
  {
    id: 'disclosure',
    category: 'navigation',
    demo: (
      <Disclosure.Root>
        <Disclosure.Heading>
          <Disclosure.Trigger>Dettagli del sopralluogo</Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>
          Il tecnico ha rilevato due pluviali da sostituire e una crepa sulla facciata sud.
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
          light: 'Chiaro',
          dark: 'Scuro',
          system: 'Sistema',
          nextLight: 'Passa a chiaro',
          nextDark: 'Passa a scuro',
          nextSystem: 'Segui il sistema',
        }}
      />
    ),
  },
  {
    id: 'canvas-node',
    category: 'navigation',
    demo: (
      <CanvasNode.Root
        kicker='Preventivo'
        title='Condominio Querceta'
        meta='in revisione · 12 giorni'
        status='In revisione'
        selected
      />
    ),
  },
  {
    id: 'typography',
    category: 'navigation',
    demo: (
      <div className='demo-stack'>
        <Heading level={3} size='title-md'>Ristrutturazione della facciata</Heading>
        <Text as='p' size='body-sm'>Il ponteggio resta montato dodici giorni.</Text>
        <Text as='code' size='code' family='mono'>PRV-2026-0417</Text>
      </div>
    ),
  },
];

const TESTED = new Set(DEMOS.map((entry) => entry.id));

/** The families the registry lists but the system does not test yet: named, never rendered. */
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
          <h3>On the roadmap</h3>
          <span className='gallery-count'>{PLANNED.length}</span>
        </header>
        <p className='gallery-note'>
          Famiglie nel registro che non dichiarano ancora le proprie variabili: si vedono qui per nome, non
          sono importate e non fingono di essere testate.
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
