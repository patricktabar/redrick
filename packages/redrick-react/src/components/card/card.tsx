import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { part } from '../../lib/part.ts';
import './card.css';

export const CARD_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export type CardOrientation = (typeof CARD_ORIENTATIONS)[number];

export const CARD_TONES = ['surface', 'raised', 'sunken', 'accent', 'plain'] as const;
export type CardTone = (typeof CARD_TONES)[number];

export const CARD_DENSITIES = ['none', 'sm', 'md', 'lg'] as const;
export type CardDensity = (typeof CARD_DENSITIES)[number];

export const CARD_MEDIA_POSITIONS = ['start', 'end'] as const;
export type CardMediaPosition = (typeof CARD_MEDIA_POSITIONS)[number];

export const CARD_ASPECTS = ['auto', 'square', '4/3', '3/2', '16/9'] as const;
export type CardAspect = (typeof CARD_ASPECTS)[number];

export const CARD_FIT = ['cover', 'contain'] as const;
export type CardFit = (typeof CARD_FIT)[number];

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * `vertical` stacks media, header, body and footer; `horizontal` puts the media beside the content and
   * lets the text carry the card's height.
   */
  orientation?: CardOrientation;
  /** The ground. `plain` draws no background and no border, for a card that sits inside another surface. */
  tone?: CardTone;
  /** Padding of the text parts. Media never takes padding: it is meant to reach the edge. */
  padding?: CardDensity;
  /** Which side the media takes. `end` mirrors the layout — and the grid line, not the visual order. */
  mediaPosition?: CardMediaPosition;
  /** The whole card is one target. With `href` the anchor covers the surface, so the small controls inside stay pressable. */
  href?: string;
  /** The link's accessible name. Without it a stretched anchor announces its URL. */
  label?: string;
  /** Hover and focus treatment. Implied by `href`. */
  interactive?: boolean;
  /**
   * The card's ground is a picture: the words switch to the on-media colours. Set it whenever you use
   * `Card.Media background` — the card cannot see inside its own slots, and guessing from a child would
   * mean `:has()`, which is below the support floor.
   */
  onMedia?: boolean;
  isSelected?: boolean;
  /** A card that cannot be opened: still readable, never pressable. */
  isDisabled?: boolean;
  children?: ReactNode;
}

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** The band's proportions. `auto` lets the image decide. */
  aspect?: CardAspect;
  fit?: CardFit;
  /** A scrim for copy laid over the image. */
  scrim?: boolean;
  /**
   * The image becomes the card's ground: it stretches under the content instead of taking a row of its own,
   * and the text switches to the on-media colours. Use with `scrim` when the picture is bright.
   */
  background?: boolean;
  children?: ReactNode;
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The small caps line above the title — a category, a date, a status. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Controls that sit on the title line: a menu, a close, a switch. */
  actions?: ReactNode;
  children?: ReactNode;
}

export type CardBodyProps = HTMLAttributes<HTMLDivElement>;
export type CardFooterProps = HTMLAttributes<HTMLDivElement>;

const CardRoot = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    className,
    orientation = 'vertical',
    tone = 'surface',
    padding = 'md',
    mediaPosition = 'start',
    href,
    label,
    interactive,
    onMedia,
    isSelected,
    isDisabled,
    children,
    ...props
  },
  ref,
) {
  const surface = (
    <div
      ref={ref}
      {...part('rdk-card', className)}
      data-orientation={orientation}
      data-tone={tone}
      data-padding={padding}
      data-media-position={mediaPosition}
      data-interactive={interactive || href ? '' : undefined}
      data-on-media={onMedia ? '' : undefined}
      data-selected={isSelected ? '' : undefined}
      data-disabled={isDisabled ? '' : undefined}
      aria-disabled={isDisabled || undefined}
      {...props}
    >
      {children}
    </div>
  );

  if (!href || isDisabled) return surface;

  /*
   * The anchor is stretched over the surface instead of wrapping it: a card holds links, buttons and menus,
   * and an anchor around a button is invalid HTML that browsers repair by moving the button out of the card.
   */
  return (
    <div
      {...part('rdk-card-frame')}
      data-linked=''
    >
      <a
        {...part('rdk-card__anchor')}
        data-rdk-focus='control'
        href={href}
        aria-label={label}
      />
      {surface}
    </div>
  );
});

const CardMedia = forwardRef<HTMLDivElement, CardMediaProps>(function CardMedia(
  { className, aspect = '16/9', fit = 'cover', scrim, background, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...part('rdk-card__media', className)}
      data-aspect={aspect}
      data-fit={fit}
      data-scrim={scrim ? '' : undefined}
      data-background={background ? '' : undefined}
      {...props}
    >
      {children}
    </div>
  );
});

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { className, eyebrow, title, description, actions, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...part('rdk-card__header', className)}
      {...props}
    >
      {eyebrow ? (
        <span
          {...part('rdk-card__eyebrow')}
          data-role='overline'
        >
          {eyebrow}
        </span>
      ) : null}
      {title || actions ? (
        <div {...part('rdk-card__title-row')}>
          {title ? <span {...part('rdk-card__title')}>{title}</span> : null}
          {actions ? <div {...part('rdk-card__title-actions')}>{actions}</div> : null}
        </div>
      ) : null}
      {description ? <p {...part('rdk-card__description')}>{description}</p> : null}
      {children}
    </div>
  );
});

const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(function CardBody({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      {...part('rdk-card__body', className)}
      {...props}
    />
  );
});

const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      {...part('rdk-card__footer', className)}
      {...props}
    />
  );
});

type CardComponent = typeof CardRoot & {
  Media: typeof CardMedia;
  Header: typeof CardHeader;
  Body: typeof CardBody;
  Footer: typeof CardFooter;
};

/**
 * A card is the surface a product keeps rebuilding: media, a header, a body and a footer, stacked or side by
 * side. It holds no opinions about what goes inside — that is the caller's domain — only about how the parts
 * sit, how they are spaced, and how the card behaves when it is selected, disabled or a link.
 */
/*
 * The names matter outside the module: Storybook's docs print the rendered tree as the example, so without a
 * displayName a consumer reading the code panel sees `<CardRoot>` and `<React.ForwardRef>` instead of the API.
 */
CardRoot.displayName = 'Card';
CardMedia.displayName = 'Card.Media';
CardHeader.displayName = 'Card.Header';
CardBody.displayName = 'Card.Body';
CardFooter.displayName = 'Card.Footer';

export const Card = Object.assign(CardRoot, {
  Media: CardMedia,
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
}) as CardComponent;
