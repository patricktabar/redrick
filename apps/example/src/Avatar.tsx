import { people, type Person } from './people.ts';

/**
 * App-level avatar. Redrick has no Avatar family yet; when it gets one this file is the only place
 * that changes. Sizes follow the same sm/md/lg roles the controls use.
 */
export function Avatar({ person, size = 'md' }: { person: Person; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span
      className='example-avatar'
      data-size={size}
    >
      <img
        src={person.avatar}
        alt={person.name}
        loading='lazy'
      />
    </span>
  );
}

export function AvatarGroup({ ids, size = 'md' }: { ids: string[]; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className='example-avatar-group'>
      {ids.map((id) => (
        <Avatar
          key={id}
          person={people[id]!}
          size={size}
        />
      ))}
    </span>
  );
}
