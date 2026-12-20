import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useState,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
export const AVATAR_VARIANTS = ['solid', 'subtle'] as const;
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
  /** `solid` fills with the tone and prints `on-solid`; `subtle` fills with the wash and inks `*-text`. */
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

export const Avatar = { Root, Image, Fallback, Group };
