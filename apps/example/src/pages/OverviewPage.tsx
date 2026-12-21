import { BarChart, LineChart } from '@patricktabar/redrick-react-charts';
import { Button } from '@patricktabar/redrick-react/button';
import { IconUserPlus } from '@patricktabar/redrick-react/domain-icons';
import { IconAlert, IconDanger, IconInfo, IconSuccess } from '@patricktabar/redrick-react/icons';
import { Meter } from '@patricktabar/redrick-react/meter';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { Text } from '@patricktabar/redrick-react/typography';
import { Avatar, AvatarGroup } from '../Avatar.tsx';
import { PageHead } from '../PageHead.tsx';
import { people } from '../people.ts';
import { queue } from '../queue.ts';

const money = (value: number) => `$${value.toLocaleString('en-US')}`;
const monthly = [
  { month: 'Jun', revenue: 18200, costs: 9100 },
  { month: 'Jul', revenue: 21400, costs: 9800 },
  { month: 'Aug', revenue: 19800, costs: 10400 },
  { month: 'Sep', revenue: 24100, costs: 11200 },
  { month: 'Oct', revenue: 27600, costs: 12100 },
  { month: 'Nov', revenue: 31200, costs: 13400 },
];
const series = [
  { key: 'revenue', label: 'Revenue', format: money },
  { key: 'costs', label: 'Costs', format: money },
];
const weeks = [
  { week: 'W44', minutes: 262 },
  { week: 'W45', minutes: 288 },
  { week: 'W46', minutes: 301 },
  { week: 'W47', minutes: 312 },
];

const recent = [
  { person: people.grace!, action: 'deployed', target: 'feat/radius to preview', age: '4m' },
  { person: people.ada!, action: 'promoted', target: 'apl-8f3c2 to production', age: '12m' },
  { person: people.emily!, action: 'commented on', target: 'the new control heights', age: '1h' },
  { person: people.linus!, action: 'opened a review for', target: 'fix/menu-focus', age: '2h' },
];

export function OverviewPage() {
  return (
    <>
      <PageHead
        section='Overview'
        title='Apollo'
        tags={
          <TagGroup.Root aria-label='Project health'>
            <TagGroup.List>
              {/* One tag per sentiment the theme emits, so the status ramp is visible in place. */}
              <TagGroup.Tag
                tone='success'
                icon={<IconSuccess size='md' />}
              >
                Healthy
              </TagGroup.Tag>
              <TagGroup.Tag
                tone='warning'
                icon={<IconAlert size='md' />}
              >
                Attention
              </TagGroup.Tag>
              <TagGroup.Tag
                tone='danger'
                icon={<IconDanger size='md' />}
              >
                Overdue
              </TagGroup.Tag>
              <TagGroup.Tag
                tone='info'
                icon={<IconInfo size='md' />}
              >
                Notice
              </TagGroup.Tag>
              <TagGroup.Tag tone='neutral'>Team plan</TagGroup.Tag>
            </TagGroup.List>
          </TagGroup.Root>
        }
        actions={
          <Button
            emphasis='outline'
            startIcon={<IconUserPlus size='sm' />}
            onPress={() => queue.add({ title: 'Invite link copied', tone: 'success' })}
          >
            Invite
          </Button>
        }
      />

      <div className='example-stats'>
        <div className='example-stat'>
          <ProgressBar
            label='Successful deploys'
            value={98}
            showValue
            tone='success'
          />
          <Text
            size='body-sm'
            tone='muted'
          >
            184 of 187 over the last 30 days
          </Text>
        </div>
        <div className='example-stat'>
          <Meter
            label='Build minutes'
            value={312}
            maxValue={500}
            showValue
          />
          <Text
            size='body-sm'
            tone='muted'
          >
            312 of 500 minutes · resets 1 December
          </Text>
        </div>
        <div className='example-stat'>
          <Text
            size='label-md'
            tone='muted'
          >
            Median deploy time
          </Text>
          <Text
            size='headline-md'
            family='sans'
            numeric
          >
            41s
          </Text>
          <Text
            size='body-sm'
            tone='muted'
          >
            6s faster than last week
          </Text>
        </div>
      </div>

      <div className='example-overview-grid'>
        <div className='example-card example-card--flush'>
          <LineChart
            title='Revenue vs costs'
            description='Last six months, in USD'
            data={monthly}
            series={series}
            xKey='month'
            xLabel='Month'
          />
        </div>
        <div className='example-side'>
          <div className='example-card'>
            <Text
              size='title-md'
              as='strong'
            >
              About Apollo
            </Text>
            <Text
              as='p'
              size='body-md'
            >
              Apollo is the deployment console for Redrick itself. It follows every branch from the first preview build
              to production, and it is where the design system argues with itself.
            </Text>
            <Text
              size='body-sm'
              tone='muted'
            >
              Ada · 4 people · since 21 Nov
            </Text>
          </div>
          <div className='example-card'>
            <div className='example-card-head'>
              <Text
                size='title-md'
                as='strong'
              >
                Team
              </Text>
              <AvatarGroup ids={['ada', 'grace', 'emily']} />
              <Text
                size='body-sm'
                tone='muted'
              >
                +1
              </Text>
            </div>
            <ul className='example-people'>
              {[people.ada!, people.grace!, people.emily!, people.danilo!].map((person) => (
                <li key={person.id}>
                  <Avatar person={person} />
                  <div>
                    <Text
                      size='label-md'
                      as='strong'
                    >
                      {person.name}
                    </Text>
                    <Text
                      size='body-sm'
                      tone='muted'
                    >
                      {person.email}
                    </Text>
                  </div>
                  <Text
                    size='body-sm'
                    tone='muted'
                  >
                    {person.role}
                  </Text>
                </li>
              ))}
            </ul>
            <Button
              emphasis='outline'
              size='sm'
              onPress={() => queue.add({ title: 'Invite link copied', tone: 'success' })}
            >
              Invite a teammate
            </Button>
          </div>
        </div>
      </div>

      <div className='example-overview-grid'>
        <div className='example-card example-card--flush'>
          <BarChart
            title='Build minutes by week'
            description='Across every environment'
            data={weeks}
            series={[{ key: 'minutes', label: 'Minutes' }]}
            xKey='week'
            xLabel='Week'
          />
        </div>
        <div className='example-card'>
          <Text
            size='title-md'
            as='strong'
          >
            Recent activity
          </Text>
          <ul className='example-feed'>
            {recent.map((event) => (
              <li key={event.target}>
                <Avatar
                  person={event.person}
                  size='sm'
                />
                <Text size='body-sm'>
                  <strong>{event.person.name}</strong> {event.action}{' '}
                  <span className='example-target'>{event.target}</span>
                </Text>
                <Text
                  size='body-sm'
                  tone='muted'
                >
                  {event.age}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
