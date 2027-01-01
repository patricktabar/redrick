import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { AVATAR_GRID_SIZE, AVATAR_PATTERNS, generateAvatarGrid, type AvatarPattern } from './generator.ts';
export { AVATAR_PATTERNS };
export type { AvatarPattern };
import './avatar.css';

type ImageState = 'loading' | 'loaded' | 'error';

const StateContext = createContext<{ state: ImageState; setState: (state: ImageState) => void }>({
  state: 'loading',
  setState: () => {},
});

export const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type AvatarSize = (typeof AVATAR_SIZES)[number];
export const AVATAR_PRESENCES = ['online', 'away', 'busy', 'offline'] as const;
export type AvatarPresence = (typeof AVATAR_PRESENCES)[number];

const PRESENCE_LABEL: Record<AvatarPresence, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
};
export const AVATAR_SHAPES = ['circle', 'rounded'] as const;
export type AvatarShape = (typeof AVATAR_SHAPES)[number];
export const AVATAR_TONES = ['accent', 'info', 'success', 'warning', 'danger', 'neutral'] as const;
export type AvatarTone = (typeof AVATAR_TONES)[number];
/**
 * `subtle` is the default because most avatars in a list are not the subject; `solid` is for the one that
 * is. Both draw the same ring-and-gap, so a row of them holds its rhythm either way.
 */
export const AVATAR_VARIANTS = ['solid', 'subtle', 'gradient'] as const;
export type AvatarVariant = (typeof AVATAR_VARIANTS)[number];

export interface AvatarRootProps extends HTMLAttributes<HTMLSpanElement> {
  size?: AvatarSize;
  /** `circle` for people, `rounded` for workspaces and projects. */
  shape?: AvatarShape;
  /**
   * A state of the person, not of the row that shows them — which is why it lives here and not on Persona.
   * The dot is decorative; the word is what a screen reader hears.
   */
  presence?: AvatarPresence;
  /**
   * The family's tone for the fill and the ring. Before this the fallback was `neutral-subtle` on the page
   * canvas — two greys a few points apart, which read as an empty circle with a smudge in it.
   */
  tone?: AvatarTone;
  /**
   * `solid` fills with the tone and prints `on-solid`; `subtle` fills with the wash and inks `*-text`;
   * `gradient` runs the solid tone into the page's ink, so the glyph keeps its contrast on both ends.
   */
  variant?: AvatarVariant;
  children?: ReactNode;
}

const Root = forwardRef<HTMLSpanElement, AvatarRootProps>(function AvatarRoot(
  { size = 'md', shape = 'circle', presence, tone = 'neutral', variant = 'subtle', className, children, ...props },
  ref,
) {
  const [state, setState] = useState<ImageState>('loading');
  return (
    <StateContext.Provider value={{ state, setState }}>
      <span
        ref={ref}
        data-size={size}
        data-shape={shape}
        data-tone={tone}
        data-variant={variant}
        data-state={state}
        data-has-presence={presence ? 'true' : undefined}
        data-rdk-part={markedName('rdk-avatar')}
        className={cx('rdk-avatar', className)}
        {...props}
      >
        {children}
        {presence ? (
          <span
            {...part('rdk-avatar__presence')}
            data-presence={presence}
            role='img'
            aria-label={PRESENCE_LABEL[presence]}
          />
        ) : null}
      </span>
    </StateContext.Provider>
  );
});

export interface AvatarImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Empty alt is correct when the adjacent text already names the person. */
  alt: string;
}

const Image = forwardRef<HTMLImageElement, AvatarImageProps>(function AvatarImage(
  { className, src, alt, onLoad, onError, ...props },
  ref,
) {
  const { state, setState } = useContext(StateContext);
  useEffect(() => setState('loading'), [src, setState]);
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      hidden={state !== 'loaded'}
      data-rdk-part={markedName('rdk-avatar__image')}
      className={cx('rdk-avatar__image', className)}
      onLoad={(event) => {
        setState('loaded');
        onLoad?.(event);
      }}
      onError={(event) => {
        setState('error');
        onError?.(event);
      }}
      {...props}
    />
  );
});

const Fallback = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AvatarFallback(
  { className, children, ...props },
  ref,
) {
  const { state } = useContext(StateContext);
  if (state === 'loaded') return null;
  return (
    <span
      ref={ref}
      aria-hidden='true'
      data-rdk-part={markedName('rdk-avatar__fallback')}
      className={cx('rdk-avatar__fallback', className)}
      {...props}
    >
      {children}
    </span>
  );
});

export interface AvatarGeneratedProps extends HTMLAttributes<HTMLSpanElement> {
  /** The identity: an email or user id. Normalised (trim + lowercase) before hashing. */
  seed: string;
  /** `life-mirror` is the house style; `life` is free-form and `life-bloom` is denser. */
  pattern?: AvatarPattern;
  /** Optional initials over the glyph; the glyph is the default, without initials. */
  initials?: string;
}

const Generated = forwardRef<HTMLSpanElement, AvatarGeneratedProps>(function AvatarGenerated(
  { seed, pattern = 'life-mirror', initials, className, ...props },
  ref,
) {
  const { state } = useContext(StateContext);
  const grid = useMemo(() => generateAvatarGrid(seed, pattern), [seed, pattern]);
  if (state === 'loaded') return null;
  return (
    <span
      ref={ref}
      aria-hidden='true'
      data-rdk-part={markedName('rdk-avatar__generated')}
      className={cx('rdk-avatar__fallback', 'rdk-avatar__generated', className)}
      {...props}
    >
      <svg
        viewBox={`0 0 ${AVATAR_GRID_SIZE} ${AVATAR_GRID_SIZE}`}
        aria-hidden='true'
        focusable='false'
      >
        {grid.map((row, y) =>
          row.map((live, x) =>
            live ? (
              <rect
                key={`${x}-${y}`}
                x={x + 0.09}
                y={y + 0.09}
                width={0.82}
                height={0.82}
                rx={0.18}
                fill='currentColor'
              />
            ) : null,
          ),
        )}
      </svg>
      {initials ? (
        <span
          data-rdk-part={markedName('rdk-avatar__generated-initials')}
          className='rdk-avatar__generated-initials'
        >
          {initials}
        </span>
      ) : null}
    </span>
  );
});

export interface AvatarGroupProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

/** Stacked avatars. The overlap ring is the surface colour, so it works on any card. */
const Group = forwardRef<HTMLSpanElement, AvatarGroupProps>(function AvatarGroup(
  { className, children, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      role='group'
      data-rdk-part={markedName('rdk-avatar-group')}
      className={cx('rdk-avatar-group', className)}
      {...props}
    >
      {children}
    </span>
  );
});

export const Avatar = { Root, Image, Fallback, Generated, Group };