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
import './avatar.css';

type ImageState = 'loading' | 'loaded' | 'error';

const StateContext = createContext<{ state: ImageState; setState: (state: ImageState) => void }>({
  state: 'loading',
  setState: () => {},
});

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'rounded';

export interface AvatarRootProps extends HTMLAttributes<HTMLSpanElement> {
  size?: AvatarSize;
  /** `circle` for people, `rounded` for workspaces and projects. */
  shape?: AvatarShape;
  children?: ReactNode;
}

const Root = forwardRef<HTMLSpanElement, AvatarRootProps>(function AvatarRoot(
  { size = 'md', shape = 'circle', className, children, ...props },
  ref,
) {
  const [state, setState] = useState<ImageState>('loading');
  return (
    <StateContext.Provider value={{ state, setState }}>
      <span
        ref={ref}
        data-size={size}
        data-shape={shape}
        data-state={state}
        className={cx('rdk-avatar', className)}
        {...props}
      >
        {children}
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
      className={cx('rdk-avatar-group', className)}
      {...props}
    >
      {children}
    </span>
  );
});

export const Avatar = { Root, Image, Fallback, Group };
