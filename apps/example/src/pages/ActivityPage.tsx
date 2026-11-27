import { useMemo, useState } from 'react';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Disclosure } from '@patricktabar/redrick-react/disclosure';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { Text } from '@patricktabar/redrick-react/typography';
import { ToggleButton, ToggleButtonGroup } from '@patricktabar/redrick-react/toggle-button';
import { Avatar } from '../Avatar.tsx';
import { PageHead } from '../PageHead.tsx';
import { people } from '../people.ts';

const events = [
  { person: people.grace!, kind: 'deploys', action: 'deployed feat/radius to preview', age: '4m ago', tone: 'neutral' },
  { person: people.ada!, kind: 'deploys', action: 'promoted apl-8f3c2 to production', age: '12m ago', tone: 'success' },
  {
    person: people.emily!,
    kind: 'comments',
    action: 'commented on the new control heights',
    age: '1h ago',
    tone: 'accent',
  },
  {
    person: people.linus!,
    kind: 'deploys',
    action: 'opened a review for fix/menu-focus',
    age: '2h ago',
    tone: 'neutral',
  },
  {
    person: people.danilo!,
    kind: 'billing',
    action: 'closed the Q2 invoice for Apollo',
    age: '5h ago',
    tone: 'success',
  },
  { person: people.susan!, kind: 'comments', action: 'approved the avatar refresh', age: '1d ago', tone: 'accent' },
  {
    person: people.ada!,
    kind: 'billing',
    action: 'raised the build minute allowance to 500',
    age: '1d ago',
    tone: 'warning',
  },
  {
    person: people.grace!,
    kind: 'deploys',
    action: 'rolled back apl-2f664 after a failed health check',
    age: '2d ago',
    tone: 'danger',
  },
];

const older = [
  { person: people.linus!, action: 'connected the GitHub repository', age: '4d ago' },
  { person: people.emily!, action: 'created the Apollo project', age: '6d ago' },
];

export function ActivityPage() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');

  const rows = useMemo(
    () =>
      events.filter((event) => {
        const matchesKind = kind === 'all' || event.kind === kind;
        const needle = query.trim().toLowerCase();
        return matchesKind && (!needle || event.action.toLowerCase().includes(needle));
      }),
    [query, kind],
  );

  return (
    <>
      <PageHead
        section='Activity'
        title='Activity'
      />
      <Banner tone='info'>Events are kept for 90 days on the Team plan. Export is available from the menu.</Banner>
      <div className='example-activity-filters'>
        <SearchField
          aria-label='Filter activity'
          placeholder='Search events'
          value={query}
          onChange={setQuery}
        />
        <ToggleButtonGroup
          selectionMode='single'
          aria-label='Event types'
          selectedKeys={[kind]}
          onSelectionChange={(keys) => setKind(String([...keys][0] ?? 'all'))}
        >
          <ToggleButton id='all'>All</ToggleButton>
          <ToggleButton id='deploys'>Deploys</ToggleButton>
          <ToggleButton id='comments'>Comments</ToggleButton>
          <ToggleButton id='billing'>Billing</ToggleButton>
        </ToggleButtonGroup>
      </div>
      <ul className='example-timeline'>
        {rows.map((event) => (
          <li key={event.action}>
            <Avatar person={event.person} />
            <div>
              <Text>
                <strong>{event.person.name}</strong> {event.action}
              </Text>
              <Text
                size='body-sm'
                tone='muted'
              >
                {event.age} · {event.kind}
              </Text>
            </div>
            <TagGroup.Root aria-label='Event tone'>
              <TagGroup.List>
                <TagGroup.Tag tone={event.tone as 'neutral'}>{event.kind}</TagGroup.Tag>
              </TagGroup.List>
            </TagGroup.Root>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className='example-empty'>
            <Text tone='muted'>No events match this filter.</Text>
          </li>
        ) : null}
      </ul>
      <Disclosure.Group>
        <Disclosure.Root id='older'>
          <Disclosure.Heading>
            <Disclosure.Trigger>Older activity</Disclosure.Trigger>
          </Disclosure.Heading>
          <Disclosure.Panel>
            <ul className='example-timeline'>
              {older.map((event) => (
                <li key={event.action}>
                  <Avatar person={event.person} />
                  <div>
                    <Text>
                      <strong>{event.person.name}</strong> {event.action}
                    </Text>
                    <Text
                      size='body-sm'
                      tone='muted'
                    >
                      {event.age}
                    </Text>
                  </div>
                </li>
              ))}
            </ul>
          </Disclosure.Panel>
        </Disclosure.Root>
      </Disclosure.Group>
    </>
  );
}
