import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Avatar, type AvatarPresence, type AvatarSize } from '../avatar/avatar.tsx';
import './persona.css';

export type PersonaSize = AvatarSize;

export interface PersonaProps extends HTMLAttributes<HTMLDivElement> {
  /** The person's name. Required: a person with no name is a picture. */
  name: ReactNode;
  /** A line under the name: role, team, handle. Truncates rather than wrapping. */
  description?: ReactNode;
  /** A short trailing detail on the same line as the name: a time, a count, a state word. */
  meta?: ReactNode;
  /** The picture. Falls back to `initials`, then to the avatar's own glyph. */
  src?: string;
  initials?: string;
  presence?: AvatarPresence;
  size?: PersonaSize;
  /** `horizontal` (default) for lists and rows; `vertical` for cards and profiles. */
  layout?: 'horizontal' | 'vertical';
  /** Whatever sits at the end of the row: a button, a menu, a badge. */
  trailing?: ReactNode;
}

/**
 * A person, as one block: picture, name, a line of context, and optionally something to do with them.
 *
 * It composes `Avatar` rather than re-implementing it — the picture, the initials and the presence dot are
 * the avatar's business. What Persona owns is the layout nobody should have to derive twice: the gap, the
 * alignment, where the name truncates, and what a missing description does to the vertical rhythm.
 */
export function Persona({
  name,
  description,
  meta,
  src,
  initials,
  presence,
  size = 'md',
  layout = 'horizontal',
  trailing,
  className,
  ...props
}: PersonaProps) {
  return (
    <div
      data-rdk-part={markedName('rdk-persona')}
      className={cx('rdk-persona', className)}
      data-size={size}
      data-layout={layout}
      {...props}
    >
      <Avatar.Root
        size={size}
        presence={presence}
      >
        {src ? (
          <Avatar.Image
            src={src}
            alt=''
          />
        ) : null}
        <Avatar.Fallback>{initials}</Avatar.Fallback>
      </Avatar.Root>
      <span {...part('rdk-persona__text')}>
        <span {...part('rdk-persona__line')}>
          <span {...part('rdk-persona__name')}>{name}</span>
          {meta ? <span {...part('rdk-persona__meta')}>{meta}</span> : null}
        </span>
        {description ? <span {...part('rdk-persona__description')}>{description}</span> : null}
      </span>
      {trailing ? <span {...part('rdk-persona__trailing')}>{trailing}</span> : null}
    </div>
  );
}
