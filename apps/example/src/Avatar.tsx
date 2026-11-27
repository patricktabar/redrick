import { Avatar as RdkAvatar } from '@patricktabar/redrick-react/avatar';
import { people, type Person } from './people.ts';

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

/**
 * The library Avatar, fed with the console's fake people. `alt=''` because every place an avatar
 * appears also prints the person's name as text.
 */
export function Avatar({ person, size = 'md' }: { person: Person; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <RdkAvatar.Root size={size}>
      <RdkAvatar.Image
        src={person.avatar}
        alt=''
      />
      <RdkAvatar.Fallback>{initials(person.name)}</RdkAvatar.Fallback>
    </RdkAvatar.Root>
  );
}

export function AvatarGroup({ ids, size = 'md' }: { ids: string[]; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <RdkAvatar.Group aria-label='Team members'>
      {ids.map((id) => (
        <Avatar
          key={id}
          person={people[id]!}
          size={size}
        />
      ))}
    </RdkAvatar.Group>
  );
}
