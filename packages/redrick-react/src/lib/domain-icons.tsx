import { forwardRef, type ReactNode } from 'react';
import { part } from './part.ts';
import type { IconSize, RdkIconProps } from './icons.tsx';

/**
 * The domain set: the twelve glyphs that name a *thing this business has* — a firm, a price book, a quote — rather than a
 * piece of chrome. It is deliberately a second module, so `@patricktabar/redrick-react/icons` stays the 47 control glyphs and
 * a consumer can tree-shake the set they do not use.
 *
 * The drawing contract (content/docs/foundations/iconography.md):
 *
 * - **24-unit box, 2px stroke, round caps and joins, no fill.** This is Lucide's geometry, and it is the contract's real
 *   anchor: the reference is the 47 glyphs these sit beside, and a 16-grid/1.5px glyph would read heavier at 16px than every
 *   control in the library. The 16px rule is an *optical check*, not a different grid.
 * - **2-unit interior radius ceiling**: two strokes meeting inside the box never turn tighter than 2, or the join pools ink.
 * - **One glyph per concept on every surface**: «Liste Materiali» in the rail and a dialog naming materiali draw the same
 *   path.
 * - **A lock is a state, a shield is a permission.** Never `IconLock` for permissions.
 * - **Import is `IconUpload`**; download stays reserved for files leaving.
 */
const makeDomainIcon = (name: string, path: ReactNode, defaultSize: IconSize = 'md') =>
  forwardRef<SVGSVGElement, RdkIconProps>(function DomainIcon({ size = defaultSize, className, ...props }, ref) {
    return (
      <svg
        ref={ref}
        {...part('rdk-icon', className)}
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
        data-size={size}
        data-rdk-domain-icon={name}
        aria-hidden='true'
        focusable='false'
        {...props}
      >
        {path}
      </svg>
    );
  });

/** The firm, the business profile. Wider than a door: at 16px a narrow building reads as a padlock. */
export const IconBuilding = makeDomainIcon(
  'building',
  <>
    <path d='M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16' />
    <path d='M3 21h18' />
    <path d='M9 8h2M13 8h2M9 12h2M13 12h2' />
    <path d='M10 21v-4h4v4' />
  </>,
);

/** Professionals — accountant, labour consultant. */
export const IconBriefcase = makeDomainIcon(
  'briefcase',
  <>
    <rect
      x='2'
      y='7'
      width='20'
      height='14'
      rx='2'
    />
    <path d='M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2' />
    <path d='M2 13h20' />
  </>,
);

/** The price book. A spine and two page blocks, because a single page is `IconFile` at 16px. */
export const IconBook = makeDomainIcon(
  'book',
  <>
    <path d='M4 6a3 3 0 0 1 3-3h13v18H7a3 3 0 0 0-3 3z' />
    <path d='M7 3v18' />
    <path d='M11 8h5M11 12h5' />
  </>,
);

/** Channels — messaging with clients and collaborators. */
export const IconChat = makeDomainIcon(
  'chat',
  <>
    <path d='M7.9 20A9 9 0 1 0 4 16.1L2 22z' />
    <path d='M8 10h8M8 14h5' />
  </>,
);

/** Permissions — never a lock; a lock is a state. */
export const IconShield = makeDomainIcon(
  'shield',
  <>
    <path d='M20 12c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67 0C7.5 19.5 4 17 4 12V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' />
    <path d='m9.5 12 2 2 3.5-4' />
  </>,
);

/** A quote — preventivo. The marks are large and central: at 16px small quotes vanish into the page. */
export const IconQuote = makeDomainIcon(
  'quote',
  <>
    <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
    <path d='M14 2v6h6' />
    <path d='M9 16v-1.5a3 3 0 0 1 3-3M9 16h2.5M14 16v-1.5a3 3 0 0 1 3-3M14 16h2.5' />
  </>,
);

/** An invoice — fattura. A page with a total rule and a euro sign big enough to survive 16px. */
export const IconInvoice = makeDomainIcon(
  'invoice',
  <>
    <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
    <path d='M14 2v6h6' />
    <path d='M16.5 11a3.5 3.5 0 1 0 0 5' />
    <path d='M9 11h2M9 13h5M9 15h2' />
  </>,
);

/** An expense receipt — ricevuta, documento di spesa. */
export const IconReceipt = makeDomainIcon(
  'receipt',
  <>
    <path d='M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2z' />
    <path d='M8 8h8M8 12h8M8 16h5' />
  </>,
);

/** A delivery note — DDT, the document that travels with the goods. */
export const IconDelivery = makeDomainIcon(
  'delivery',
  <>
    <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
    <path d='M14 2v6h6' />
    <path d='M8 15h7M12 12l3 3-3 3' />
  </>,
);

/** A certificate — DURC, idoneità: a compliance document worth a seal. */
export const IconCertificate = makeDomainIcon(
  'certificate',
  <>
    <path d='M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z' />
    <path d='M8.2 13.9 7 22l5-3 5 3-1.2-8.1' />
    <path d='m9.5 9 1.8 1.8L14.5 7.5' />
  </>,
);

/** Invite a person — «invita un collaboratore». */
export const IconUserPlus = makeDomainIcon(
  'user-plus',
  <>
    <path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' />
    <path d='M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' />
    <path d='M19 8v6M22 11h-6' />
  </>,
);

/** Generate an order — «genera l'ordine»: a form that checks out. */
export const IconOrderCheck = makeDomainIcon(
  'order-check',
  <>
    <path d='M9 3h6a1 1 0 0 1 1 1v1H8V4a1 1 0 0 1 1-1z' />
    <path d='M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2' />
    <path d='m9 14 2 2 4-4' />
  </>,
);

/** Every domain glyph, for the catalogue, the coverage gate and the specimen story. */
export const DOMAIN_ICONS = {
  building: IconBuilding,
  briefcase: IconBriefcase,
  book: IconBook,
  chat: IconChat,
  shield: IconShield,
  quote: IconQuote,
  invoice: IconInvoice,
  receipt: IconReceipt,
  delivery: IconDelivery,
  certificate: IconCertificate,
  'user-plus': IconUserPlus,
  'order-check': IconOrderCheck,
} as const;

export type DomainIconName = keyof typeof DOMAIN_ICONS;
