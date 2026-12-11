import { createContext, useContext, type ReactNode } from 'react';

/**
 * The content language is a parameter, not a constant: a story that only reads well in English hides the
 * defects a real Italian page shows — a label that wraps to two lines, an amount that pushes a column, a
 * state word that is longer than its chip. The toolbar picks the language, the dictionary supplies the
 * strings, and no story hard-codes a sentence.
 */
export type RealLang = 'it' | 'en';

export interface RealCopy {
  project: {
    name: string;
    client: string;
    address: string;
    summary: string;
    status: string;
    owner: string;
    budget: string;
    deadline: string;
  };
  practice: { number: string; state: string; next: string; amount: string };
  actions: { send: string; saveDraft: string; cancel: string; delete: string; detail: string; remind: string };
  form: {
    company: string;
    companyHint: string;
    vat: string;
    vatHint: string;
    vatError: string;
    address: string;
    addressHint: string;
    amount: string;
  };
  select: { label: string; hint: string; options: string[] };
  table: {
    caption: string;
    columns: [string, string, string, string, string];
    rows: { client: string; work: string; amount: string; state: string; due: string }[];
  };
  dialog: { title: string; body: string; confirm: string; cancel: string };
  banner: { title: string; body: string; action: string };
  tags: string[];
  people: { name: string; role: string; initials: string }[];
  consent: string;
  payment: { label: string; options: string[] };
  reminder: string;
  digest: string;
  notes: { label: string; hint: string; value: string };
  town: { label: string; hint: string; options: string[] };
  visit: { label: string; hint: string };
  tabs: { label: string; items: { id: string; label: string; body: string }[] };
  menu: { label: string; items: { id: string; label: string; shortcut: string }[] };
  disclosure: { title: string; body: string };
  toolbar: { label: string; actions: string[] };
  measures: {
    done: { label: string; value: number; description: string };
    budget: { label: string; value: number; max: number; description: string };
    deposit: { label: string; hint: string };
  };
  inputs: {
    search: { label: string; placeholder: string; value: string };
    units: { label: string; hint: string };
    priority: { label: string; values: string[] };
    people: { label: string };
  };
  links: { detail: string; file: string };
  range: { label: string; presets: { id: string; label: string }[] };
  toast: { title: string; body: string; action: string };
  theme: { light: string; dark: string; system: string; nextLight: string; nextDark: string; nextSystem: string };
  schedule: { selected: string; note: string };
  calendar: { previous: string; next: string; open: string };
  time: { label: string; hint: string };
  node: { kicker: string; meta: string };
  type: { title: string; body: string; code: string };
  loading: { quotes: string; card: string };
  toggles: string[];
  issue: { intro: string; submit: string };
  files: { label: string; hint: string; browse: string; name: string; size: string };
  list: { label: string; active: string; archived: string };
  grid: { label: string };
  sections: { done: string; next: string };
  keys: { combo: string; action: string };
  tip: { label: string; body: string };
  popover: { title: string; filters: string[] };
  colors: { label: string };
  page: { crumbs: string[]; title: string; description: string; tiles: { title: string; description: string; meta: string }[] };
}

const it: RealCopy = {
  project: {
    name: 'Condominio Querceta',
    client: 'Immobiliare Fiorentina S.r.l.',
    address: 'Via dei Cappuccini 18, Firenze',
    summary:
      'Ristrutturazione della facciata e impermeabilizzazione del lastrico solare. I lavori sono iniziati il 3 marzo e devono chiudersi entro il 30 giugno, prima dell’assemblea straordinaria.',
    status: 'In corso',
    owner: 'Marta Bellini',
    budget: '€ 48.500,00',
    deadline: '30 giugno 2027',
  },
  practice: {
    number: 'PRV-2026-0417',
    state: 'In revisione',
    next: 'prossimo: consegna il preventivo entro venerdì',
    amount: '€ 9.880,00',
  },
  actions: {
    send: 'Invia preventivo',
    saveDraft: 'Salva bozza',
    cancel: 'Annulla',
    delete: 'Elimina bozza',
    detail: 'Apri il dettaglio',
    remind: 'Sollecita i clienti',
  },
  form: {
    company: 'Ragione sociale',
    companyHint: 'Come compare in fattura e sul contratto.',
    vat: 'Partita IVA',
    vatHint: 'Undici cifre, senza spazi né punti.',
    vatError: 'La partita IVA deve avere 11 cifre: ne hai inserite 9.',
    address: 'Indirizzo del cantiere',
    addressHint: 'Via, numero civico e città: è l’indirizzo che compare sul sopralluogo.',
    amount: 'Importo dell’offerta',
  },
  select: {
    label: 'Tipo di intervento',
    hint: 'Decide le voci di spesa precompilate nel preventivo.',
    options: [
      'Ristrutturazione facciata',
      'Impermeabilizzazione lastrico solare',
      'Manutenzione ascensore',
      'Riqualificazione del giardino',
    ],
  },
  table: {
    caption: 'Preventivi del mese',
    columns: ['Committente', 'Intervento', 'Importo', 'Stato', 'Consegna'],
    rows: [
      { client: 'Condominio Querceta', work: 'Facciata', amount: '€ 9.880,00', state: 'In revisione', due: '12 dic' },
      { client: 'Condominio Le Magnolie', work: 'Lastrico solare', amount: '€ 12.450,50', state: 'Firmato', due: '9 dic' },
      { client: 'Villa San Gervaso', work: 'Giardino', amount: '€ 3.204,00', state: 'Scaduto', due: '2 dic' },
      { client: 'Immobiliare Fiorentina S.r.l.', work: 'Ascensore', amount: '€ 1.870,00', state: 'Bozza', due: '—' },
    ],
  },
  dialog: {
    title: 'Eliminare la bozza?',
    body: 'La bozza del preventivo per il Condominio Querceta verrà eliminata insieme alle voci di spesa già inserite. L’operazione non si può annullare.',
    confirm: 'Elimina bozza',
    cancel: 'Tieni la bozza',
  },
  banner: {
    title: '3 preventivi in attesa di firma',
    body: 'Il più vecchio è fermo da dodici giorni: Condominio Le Magnolie, € 12.450,50. Senza firma la consegna slitta a gennaio.',
    action: 'Sollecita i clienti',
  },
  tags: ['In revisione', 'Firmato', 'Scaduto', 'Bozza', 'Da sollecitare'],
  people: [
    { name: 'Marta Bellini', role: 'Amministratrice di condominio', initials: 'MB' },
    { name: 'Gianni Ferretti', role: 'Tecnico del condominio', initials: 'GF' },
    { name: 'Sara Conti', role: 'Ufficio preventivi', initials: 'SC' },
  ],
  consent:
    'Acconsento al trattamento dei dati per la gestione del preventivo, del sopralluogo e delle comunicazioni successive.',
  payment: {
    label: 'Modalità di pagamento',
    options: [
      'Bonifico bancario a 30 giorni dalla firma',
      'Rimessa diretta in cantiere, con ricevuta del caposquadra',
      'Carta di credito dell’amministratore, una rata per unità',
    ],
  },
  reminder: 'Invia un promemoria il giorno prima del sopralluogo',
  digest: 'Riassumi i preventivi aperti ogni lunedì mattina',
  notes: {
    label: 'Note per il cantiere',
    hint: 'Le legge chi esegue i lavori: orari, accessi, materiali.',
    value:
      'Accesso dal cortile interno, citofono al numero 7. Il ponteggio va montato dopo le 8:30 per non bloccare il portone. Materiali da depositare nel garage al piano -1, non in strada.',
  },
  town: {
    label: 'Comune del cantiere',
    hint: 'Decide la tariffa di trasferta e il permesso di occupazione del suolo pubblico.',
    options: ['Firenze', 'Fiesole', 'Bagno a Ripoli', 'Scandicci', 'Sesto Fiorentino'],
  },
  visit: { label: 'Data del sopralluogo', hint: 'Il tecnico conferma entro 48 ore.' },
  tabs: {
    label: 'Sezioni del preventivo',
    items: [
      { id: 'quote', label: 'Preventivo', body: 'Ristrutturazione della facciata, 42 unità immobiliari. Importo € 9.880,00, IVA al 10% inclusa.' },
      { id: 'items', label: 'Voci di spesa', body: 'Ponteggio 12 giorni, rasatura e tinteggiatura, sostituzione di due pluviali.' },
      { id: 'files', label: 'Allegati', body: 'Planimetria, computo metrico estimativo, visura catastale.' },
      { id: 'history', label: 'Cronologia', body: 'Bozza creata il 4 marzo, inviata il 6, sollecitata il 9.' },
    ],
  },
  menu: {
    label: 'Azioni sul preventivo',
    items: [
      { id: 'open', label: 'Apri il preventivo', shortcut: '⌘O' },
      { id: 'duplicate', label: 'Duplica per un altro condominio', shortcut: '⌘D' },
      { id: 'assign', label: 'Assegna al tecnico', shortcut: '⌘A' },
      { id: 'delete', label: 'Elimina la bozza', shortcut: '⌘⌫' },
    ],
  },
  disclosure: {
    title: 'Dettagli del sopralluogo',
    body: 'Il tecnico ha rilevato due pluviali da sostituire e una crepa sulla facciata sud. La stima include già la rasatura e la tinteggiatura, ma non il rifacimento dei davanzali.',
  },
  toolbar: { label: 'Azioni di progetto', actions: ['Modifica', 'Duplica', 'Archivia'] },
  measures: {
    done: { label: 'Lavori completati', value: 68, description: 'Ponteggio montato e facciata sud rasata' },
    budget: {
      label: 'Budget impegnato',
      value: 32400,
      max: 48500,
      description: 'Su € 48.500,00 approvati dall’assemblea',
    },
    deposit: { label: 'Acconto richiesto', hint: 'Il saldo alla consegna dei lavori, entro il 30 giugno.' },
  },
  inputs: {
    search: { label: 'Cerca', placeholder: 'Committente o numero di preventivo', value: 'Querceta' },
    units: { label: 'Unità immobiliari', hint: 'Serve per calcolare la quota per unità.' },
    priority: { label: 'Priorità', values: ['Alta', 'Media', 'Bassa'] },
    people: { label: 'Assegnatari del preventivo' },
  },
  links: {
    detail: 'Vedi il preventivo completo',
    file: 'Apri la visura catastale (PDF, 240 kB)',
  },
  issue: { intro: 'Compila i dati del committente per emettere il preventivo.', submit: 'Emetti il preventivo' },
  files: {
    label: 'Allega il computo metrico',
    hint: 'PDF o XLSX, massimo 10 MB',
    browse: 'Scegli un file',
    name: 'computo-querceta-2026.pdf',
    size: '1,2 MB',
  },
  list: { label: 'Preventivi aperti', active: 'In lavorazione', archived: 'Archiviati' },
  grid: { label: 'Documenti del cantiere' },
  sections: { done: 'Lavori eseguiti', next: 'Lavori da eseguire' },
  keys: { combo: '⌘ K', action: 'Cerca un preventivo' },
  tip: { label: 'Totale IVA inclusa', body: '€ 9.880,00 più IVA al 10%: € 10.868,00' },
  popover: {
    title: 'Filtri sui preventivi',
    filters: ['Solo in revisione', 'Assegnati a me', 'Scaduti questa settimana'],
  },
  colors: { label: 'Colore dell’etichetta' },
  schedule: { selected: '18 dicembre 2026', note: 'Sopralluogo confermato con il tecnico del condominio.' },
  calendar: { previous: 'Mese precedente', next: 'Mese successivo', open: 'Apri il calendario' },
  time: { label: 'Orario di accesso al cantiere', hint: 'Il portone resta aperto fino alle 12:30.' },
  node: { kicker: 'Preventivo', meta: 'in revisione · 12 giorni' },
  type: {
    title: 'Ristrutturazione della facciata',
    body: 'Il ponteggio resta montato dodici giorni. La rasatura copre 420 metri quadri e la tinteggiatura usa la tinta approvata dall’assemblea.',
    code: 'PRV-2026-0417',
  },
  loading: { quotes: 'Caricamento dei preventivi…', card: 'Caricamento del preventivo' },
  toggles: ['In revisione', 'Firmati', 'Scaduti'],
  range: {
    label: 'Periodo di consegna dei lavori',
    presets: [
      { id: 'week', label: 'Questa settimana' },
      { id: 'month', label: 'Questo mese' },
      { id: 'quarter', label: 'Ultimi 90 giorni' },
    ],
  },
  toast: {
    title: 'Preventivo inviato',
    body: 'Il committente riceverà una copia entro un minuto. Puoi annullare l’invio fino a quando non la apre.',
    action: 'Annulla invio',
  },
  theme: {
    light: 'Chiaro',
    dark: 'Scuro',
    system: 'Sistema',
    nextLight: 'Passa a chiaro',
    nextDark: 'Passa a scuro',
    nextSystem: 'Segui il sistema',
  },
  page: {
    crumbs: ['Preventivi', 'Condominio Querceta'],
    title: 'Preventivo PRV-2026-0417',
    description:
      'Ristrutturazione della facciata per il Condominio Querceta, 42 unità immobiliari. La bozza è pronta: manca la firma dell’amministratore e la conferma della data di cantiere.',
    tiles: [
      { title: 'Sopralluogo', description: 'Eseguito il 4 marzo da Marta Bellini, con il tecnico del condominio.', meta: '4 mar' },
      { title: 'Offerta', description: 'Tre voci di spesa, IVA al 10% inclusa, validità trenta giorni.', meta: '€ 9.880,00' },
      { title: 'Firma', description: 'In attesa dell’amministratore: sollecito già inviato due volte.', meta: '12 giorni' },
    ],
  },
};

const en: RealCopy = {
  project: {
    name: 'Querceta Condominium',
    client: 'Florentine Real Estate Ltd.',
    address: '18 Via dei Cappuccini, Florence',
    summary:
      'Facade renovation and waterproofing of the roof terrace. Work started on 3 March and has to close by 30 June, before the extraordinary assembly.',
    status: 'In progress',
    owner: 'Marta Bellini',
    budget: '€ 48,500.00',
    deadline: '30 June 2027',
  },
  practice: {
    number: 'QTE-2026-0417',
    state: 'In review',
    next: 'next: send the quote by Friday',
    amount: '€ 9,880.00',
  },
  actions: {
    send: 'Send quote',
    saveDraft: 'Save draft',
    cancel: 'Cancel',
    delete: 'Delete draft',
    detail: 'Open details',
    remind: 'Remind clients',
  },
  form: {
    company: 'Legal name',
    companyHint: 'As it appears on the invoice and the contract.',
    vat: 'VAT number',
    vatHint: 'Eleven digits, no spaces or dots.',
    vatError: 'A VAT number has 11 digits: you entered 9.',
    address: 'Site address',
    addressHint: 'Street, number and city: the address printed on the survey.',
    amount: 'Offer amount',
  },
  select: {
    label: 'Type of work',
    hint: 'Sets the line items prefilled in the quote.',
    options: ['Facade renovation', 'Roof terrace waterproofing', 'Lift maintenance', 'Garden refurbishment'],
  },
  table: {
    caption: 'Quotes this month',
    columns: ['Client', 'Work', 'Amount', 'Status', 'Due'],
    rows: [
      { client: 'Querceta Condominium', work: 'Facade', amount: '€ 9,880.00', state: 'In review', due: '12 Dec' },
      { client: 'Le Magnolie Condominium', work: 'Roof terrace', amount: '€ 12,450.50', state: 'Signed', due: '9 Dec' },
      { client: 'Villa San Gervaso', work: 'Garden', amount: '€ 3,204.00', state: 'Expired', due: '2 Dec' },
      { client: 'Florentine Real Estate Ltd.', work: 'Lift', amount: '€ 1,870.00', state: 'Draft', due: '—' },
    ],
  },
  dialog: {
    title: 'Delete the draft?',
    body: 'The draft quote for Querceta Condominium will be deleted together with the line items already entered. This cannot be undone.',
    confirm: 'Delete draft',
    cancel: 'Keep the draft',
  },
  banner: {
    title: '3 quotes waiting for a signature',
    body: 'The oldest has been waiting twelve days: Le Magnolie Condominium, € 12,450.50. Without a signature delivery slips to January.',
    action: 'Remind clients',
  },
  tags: ['In review', 'Signed', 'Expired', 'Draft', 'Needs a nudge'],
  people: [
    { name: 'Marta Bellini', role: 'Building administrator', initials: 'MB' },
    { name: 'Gianni Ferretti', role: 'Building technician', initials: 'GF' },
    { name: 'Sara Conti', role: 'Quotes desk', initials: 'SC' },
  ],
  consent:
    'I agree to the processing of my data for the quote, the site survey and any follow-up communication.',
  payment: {
    label: 'Payment method',
    options: [
      'Bank transfer, 30 days from signature',
      'Direct payment on site, with the foreman’s receipt',
      'The administrator’s card, one instalment per unit',
    ],
  },
  reminder: 'Send a reminder the day before the survey',
  digest: 'Summarise open quotes every Monday morning',
  notes: {
    label: 'Site notes',
    hint: 'Read by whoever does the work: hours, access, materials.',
    value:
      'Access through the inner courtyard, buzzer number 7. The scaffolding goes up after 8:30 so the front door stays clear. Materials go in the basement garage, not on the street.',
  },
  town: {
    label: 'Site municipality',
    hint: 'Sets the travel rate and the permit for occupying public land.',
    options: ['Florence', 'Fiesole', 'Bagno a Ripoli', 'Scandicci', 'Sesto Fiorentino'],
  },
  visit: { label: 'Survey date', hint: 'The technician confirms within 48 hours.' },
  tabs: {
    label: 'Quote sections',
    items: [
      { id: 'quote', label: 'Quote', body: 'Facade renovation, 42 units. € 9,880.00, 10% VAT included.' },
      { id: 'items', label: 'Line items', body: 'Scaffolding for 12 days, rendering and painting, two downpipes replaced.' },
      { id: 'files', label: 'Attachments', body: 'Floor plan, bill of quantities, land registry extract.' },
      { id: 'history', label: 'History', body: 'Draft created 4 March, sent 6 March, reminded 9 March.' },
    ],
  },
  menu: {
    label: 'Quote actions',
    items: [
      { id: 'open', label: 'Open the quote', shortcut: '⌘O' },
      { id: 'duplicate', label: 'Duplicate for another building', shortcut: '⌘D' },
      { id: 'assign', label: 'Assign to the technician', shortcut: '⌘A' },
      { id: 'delete', label: 'Delete the draft', shortcut: '⌘⌫' },
    ],
  },
  disclosure: {
    title: 'Survey details',
    body: 'The technician found two downpipes to replace and a crack on the south facade. The estimate already covers rendering and painting, but not the sills.',
  },
  toolbar: { label: 'Project actions', actions: ['Edit', 'Duplicate', 'Archive'] },
  measures: {
    done: { label: 'Work completed', value: 68, description: 'Scaffolding up and the south facade rendered' },
    budget: {
      label: 'Budget committed',
      value: 32400,
      max: 48500,
      description: 'Of € 48,500.00 approved by the assembly',
    },
    deposit: { label: 'Deposit requested', hint: 'The balance on completion, by 30 June.' },
  },
  inputs: {
    search: { label: 'Search', placeholder: 'Client or quote number', value: 'Querceta' },
    units: { label: 'Units', hint: 'Used to work out the share per unit.' },
    priority: { label: 'Priority', values: ['High', 'Medium', 'Low'] },
    people: { label: 'Quote assignees' },
  },
  links: {
    detail: 'See the full quote',
    file: 'Open the land registry extract (PDF, 240 kB)',
  },
  issue: { intro: 'Fill in the client details to issue the quote.', submit: 'Issue the quote' },
  files: {
    label: 'Attach the bill of quantities',
    hint: 'PDF or XLSX, up to 10 MB',
    browse: 'Choose a file',
    name: 'querceta-boq-2026.pdf',
    size: '1.2 MB',
  },
  list: { label: 'Open quotes', active: 'In progress', archived: 'Archived' },
  grid: { label: 'Site documents' },
  sections: { done: 'Work completed', next: 'Work to do' },
  keys: { combo: '⌘ K', action: 'Search quotes' },
  tip: { label: 'Total including VAT', body: '€ 9,880.00 plus 10% VAT: € 10,868.00' },
  popover: {
    title: 'Quote filters',
    filters: ['Only in review', 'Assigned to me', 'Expiring this week'],
  },
  colors: { label: 'Label colour' },
  schedule: { selected: '18 December 2026', note: 'Survey confirmed with the building technician.' },
  calendar: { previous: 'Previous month', next: 'Next month', open: 'Open the calendar' },
  time: { label: 'Site access time', hint: 'The front door stays open until 12:30.' },
  node: { kicker: 'Quote', meta: 'in review · 12 days' },
  type: {
    title: 'Facade renovation',
    body: 'The scaffolding stays up for twelve days. Rendering covers 420 square metres and the paint is the one the assembly approved.',
    code: 'QTE-2026-0417',
  },
  loading: { quotes: 'Loading quotes…', card: 'Loading the quote' },
  toggles: ['In review', 'Signed', 'Expired'],
  range: {
    label: 'Work delivery period',
    presets: [
      { id: 'week', label: 'This week' },
      { id: 'month', label: 'This month' },
      { id: 'quarter', label: 'Last 90 days' },
    ],
  },
  toast: {
    title: 'Quote sent',
    body: 'The client will get a copy within a minute. You can cancel the send until they open it.',
    action: 'Cancel send',
  },
  theme: {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    nextLight: 'Switch to light',
    nextDark: 'Switch to dark',
    nextSystem: 'Follow the system',
  },
  page: {
    crumbs: ['Quotes', 'Querceta Condominium'],
    title: 'Quote QTE-2026-0417',
    description:
      'Facade renovation for Querceta Condominium, 42 units. The draft is ready: it needs the administrator’s signature and a confirmed site date.',
    tiles: [
      { title: 'Site survey', description: 'Carried out on 4 March by Marta Bellini, with the building technician.', meta: '4 Mar' },
      { title: 'Offer', description: 'Three line items, 10% VAT included, valid for thirty days.', meta: '€ 9,880.00' },
      { title: 'Signature', description: 'Waiting for the administrator: two reminders already sent.', meta: '12 days' },
    ],
  },
};

export const REAL_COPY: Record<RealLang, RealCopy> = { it, en };

const LangContext = createContext<RealLang>('it');

export function RealCopyProvider({ lang, children }: { lang: RealLang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** The strings for the language the toolbar is on. Every real-content story reads them through this. */
export function useRealCopy(): RealCopy {
  return REAL_COPY[useContext(LangContext)];
}
