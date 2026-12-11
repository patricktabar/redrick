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
