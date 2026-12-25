import { ChevronRight } from 'lucide-react';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import { IconAlert, IconDanger, IconInfo, IconSuccess, IconUpload } from '@patricktabar/redrick-react/icons';
import { IconUserPlus } from '@patricktabar/redrick-react/domain-icons';
import { LineChart } from '@patricktabar/redrick-react-charts';
import { MetricsCard } from '@patricktabar/redrick-react/metrics-card';
import { Page } from '@patricktabar/redrick-react/page';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Status, type StatusTone } from '@patricktabar/redrick-react/status';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { TimelineList } from '@patricktabar/redrick-react/timeline';
import { Text } from '@patricktabar/redrick-react/typography';
import { ColorPicker, type TokenSwatch } from '@patricktabar/redrick-react/color-picker';
import { bandMap } from '@patricktabar/redrick-themes';
import { studioToasts } from '../toasts.ts';

/*
 * Three series, three colours from the theme's own chart scale (`--rdk-chart-1..8`), not a palette invented
 * for the demo: previews, deploys and rollbacks are the three counts a week actually produces, and they share
 * one unit, so they belong on one axis.
 */
const week = [
  { day: 'Mon', preview: 22, deploy: 14, rollback: 1 },
  { day: 'Tue', preview: 26, deploy: 18, rollback: 0 },
  { day: 'Wed', preview: 19, deploy: 11, rollback: 2 },
  { day: 'Thu', preview: 31, deploy: 21, rollback: 1 },
  { day: 'Fri', preview: 24, deploy: 17, rollback: 0 },
  { day: 'Sat', preview: 8, deploy: 6, rollback: 0 },
  { day: 'Sun', preview: 5, deploy: 4, rollback: 0 },
];

const series = [
  { key: 'preview', label: 'Previews' },
  { key: 'deploy', label: 'Deploys' },
  { key: 'rollback', label: 'Rollbacks' },
];

interface CycleStep {
  id: string;
  label: string;
  tone: StatusTone;
  pulse?: boolean;
}

const cycle: CycleStep[] = [
  { id: 'build', label: 'Build', tone: 'success' },
  { id: 'test', label: 'Test', tone: 'success' },
  { id: 'promote', label: 'Promozione', tone: 'accent', pulse: true },
  { id: 'live', label: 'Live', tone: 'neutral' },
];

const activity = [
  {
    time: '4 min',
    title: 'Deploy promoted to production',
    description: 'apl-8f3c2 · main',
    actor: 'Ada Lovelace',
    tone: 'success' as const,
  },
  {
    time: '12 min',
    title: 'Preview created for feat/radius',
    description: 'apl-9c1e4 · 6 commit',
    actor: 'Grace Hopper',
    tone: 'accent' as const,
  },
  {
    time: '1 h',
    title: 'Deploy failed on staging',
    description: 'comet-3d81f · fix/checkout · build error',
    actor: 'Emily Adams',
    tone: 'danger' as const,
  },
  {
    time: '2 h',
    title: 'Review opened',
    description: 'fix/menu-focus · 3 file',
    actor: 'Linus Park',
    tone: 'neutral' as const,
  },
];

/**
 * The same page with the content still arriving: the shapes are the ones the real blocks occupy, so the
 * resolve does not jump the layout.
 */
function DashboardSkeleton() {
  return (
    <>
      <div className='preview-panel'>
        <Skeleton width='32%' height='14px' />
        <Skeleton width='68%' height='12px' />
      </div>

      <div className='preview-kpis'>
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className='preview-panel'
          >
            <Skeleton width='55%' height='12px' />
            <Skeleton width='38%' height='30px' />
            <Skeleton width='45%' height='12px' />
          </div>
        ))}
      </div>

      <div className='preview-panel'>
        <Skeleton width='18%' height='14px' />
        <Skeleton width='62%' height='12px' />
      </div>

      <div className='preview-split'>
        <div className='preview-panel'>
          <Skeleton width='34%' height='14px' />
          <Skeleton height='300px' radius='surface' />
        </div>
        <div className='preview-panel'>
          <Skeleton width='44%' height='14px' />
          <Skeleton lines={2} width='86%' />
          <Skeleton lines={2} width='74%' />
          <Skeleton lines={2} width='80%' />
          <Skeleton lines={2} width='68%' />
        </div>
      </div>
    </>
  );
}

/**
 * The page the consumer ratified: a greeting instead of a title, three numbers where one is the reason
 * you are here, and the state of the cycle that produced them. Every family on it is one the system
 * ships — no mock markup standing in for a component.
 */
/**
 * The accent ramp, as the picker's swatches: the same `bandMap` the generator uses, so the label under a
 * step is the job the step does rather than a number typed twice.
 */
function accentSwatches(tokens: Record<string, string>): TokenSwatch[] {
  return bandMap('accent', 'light')
    .filter((chip) => chip.job !== 'unassigned')
    .map((chip) => ({
      value: tokens[`color.accent.${chip.step}`] ?? '#000000',
      token: `color.accent.${chip.step}`,
      ramp: 'accent',
      step: chip.step,
    }));
}

export function DashboardPage({
  loading = false,
  accent,
  tokens,
  onAccent,
}: {
  loading?: boolean;
  accent?: string;
  tokens?: Record<string, string>;
  onAccent?: (value: string) => void;
}) {
  return (
    <div className='preview'>
      <Page.Root>
        {/*
          * The first section is a composed block, not a page header: identity with its state, a kicker, a
          * display line, a lead, the two actions, and a mono footer that carries the id. The same anatomy
          * repeats down the page, which is what makes a screen look authored instead of assembled.
          */}
        <header className='block'>
          <div className='block__head'>
            <Avatar.Root
              size='md'
              presence='online'
            >
              <Avatar.Fallback>AL</Avatar.Fallback>
            </Avatar.Root>
            <span className='block__who'>
              <strong>Ada Lovelace</strong>
              <span>Platform · on call this week</span>
            </span>
            <TagGroup.Root
              aria-label='Project status'
              className='block__status'
            >
              <TagGroup.List>
                {/* One tag per sentiment the palette emits: the status ramp is judged here, in place,
                    not only on a swatch row. `Plan: Team` is a fact, not a sentiment, so it stays neutral.
                    The glyph is the tag's own leading `icon` slot — `Badge` has no start slot, only a
                    suffix — and the label still carries the meaning, so colour and icon are never alone. */}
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
                <TagGroup.Tag tone='neutral'>Plan: Team</TagGroup.Tag>
              </TagGroup.List>
            </TagGroup.Root>
          </div>

          <p className='block__kicker'>Console · Apollo</p>
          <h2 className='block__display'>
            Deployment health, <em>with the trail</em> that goes with it.
          </h2>
          <p className='block__lead'>
            Every environment reports here, and the audit keeps who did what. Nothing on this page is a
            mock-up: these are the same families a consumer composes.
          </p>
          <div className='block__actions'>
            <Button
              emphasis='outline'
              startIcon={<IconUserPlus size='sm' />}
            >
              Invite
            </Button>
            <Button
              isPending={loading}
              startIcon={<IconUpload size='sm' />}
              onPress={() =>
                studioToasts.add({ title: 'Deploy queued', description: 'apl-9c1e4 · main', tone: 'success' })
              }
            >
              New deploy
            </Button>
          </div>
          <div className='block__foot'>
            <span>console.apollo · PRV-2026-0417</span>
            <span>12 Dec · 09:14</span>
          </div>
        </header>

        <section className='block'>
          <p className='block__kicker'>Materials</p>
          <h2 className='block__display'>Gradient, glass, pattern — surfaces, not decorations.</h2>
          <p className='block__lead'>
            A block carries the gradient of its tone; a pane over another goes glass; a whole-day event is
            hatched. Each one is a token with a parameter, so a consumer asks for it instead of rebuilding it.
          </p>
          <div className='materials'>
            <div className='materials__demo'>
              <div className='materials__glass'>
                <strong>Glass surface · 14px</strong>
                <p>A translucent layer for modals, command palettes and floating panels.</p>
                <code>blur(14px) · 55% surface · 1px hairline</code>
              </div>
            </div>
            <div className='materials__swatches'>
              {[
                ['gradient.linear', '135deg · accent → accent-11', 'linear'],
                ['gradient.mesh', 'two radial stops · accent, info', 'mesh'],
                ['pattern.grid', '1px dot · neutral-8 · 12px', 'grid'],
                ['pattern.hatch', '45deg · accent-9', 'hatch'],
              ].map(([name, note, kind]) => (
                <div
                  key={name}
                  className='materials__sw'
                >
                  <span
                    className='materials__chip'
                    data-kind={kind}
                  />
                  <strong>{name}</strong>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </div>
          <div className='block__foot'>
            <span>--rdk-material-gradient-mesh · --rdk-pattern-grid · --rdk-pattern-hatch</span>
            <span>4 tokens</span>
          </div>
        </section>

        <Page.Content aria-busy={loading || undefined}>
          {loading ? (
            <DashboardSkeleton />
          ) : (
            <>
          <Banner
            tone='warning'
            title="Last night's deploy failed"
            action={
              <Button
                emphasis='outline'
                size='sm'
              >
                Open the log
              </Button>
            }
          >
            Apollo · produzione non ha ricevuto l’ultimo commit di main. Gli altri ambienti sono aggiornati.
          </Banner>

          <div className='preview-kpis'>
            <MetricsCard
              className='preview-kpi--accent'
              label='Successful deploys'
              value='98'
              unit='%'
              delta={{ value: '+2,4%', tone: 'success', direction: 'up' }}
              comparison='184 of 187, last 30 days'
            />
            <MetricsCard
              label='Median build time'
              value='41'
              unit='s'
              delta={{ value: '6s', tone: 'success', direction: 'down' }}
              comparison='vs last week'
            />
            <MetricsCard
              label='In coda'
              value='3'
              delta={{ value: '+2', tone: 'warning', direction: 'up' }}
              comparison='waiting for a runner'
            />
          </div>

          <section className='preview-panel'>
            <div className='cycle-row'>
              <div className='preview-panel-titles'>
                <Text
                  size='title-sm'
                  as='strong'
                >
                  Ciclo di deploy
                </Text>
                <Badge
                  tone='accent'
                  size='2xs'
                >
                  in corso
                </Badge>
              </div>

              <ol
                className='cycle'
                aria-label='Deploy cycle stages'
              >
                {cycle.map((step, index) => (
                  <li
                    key={step.id}
                    className='cycle__step'
                  >
                    <Status
                      tone={step.tone}
                      size='sm'
                      pulse={step.pulse}
                    >
                      {step.label}
                    </Status>
                    {index < cycle.length - 1 ? (
                      <ChevronRight
                        className='cycle__chevron'
                        size={12}
                        aria-hidden='true'
                      />
                    ) : null}
                  </li>
                ))}
              </ol>

              <Text
                size='body-sm'
                tone='muted'
                className='cycle-meta'
              >
                apl-9c1e4 · 4 commit da main
              </Text>
            </div>
          </section>

          {/*
            * The seed, in the page rather than only in the rail: a colour is judged on the thing it
            * paints, and here the ramp under it is the generated one — change the seed and the twelve
            * steps redraw as you watch.
            */}
          {accent && tokens && onAccent ? (
            <section className='preview-panel accent-card'>
              <header className='preview-panel-head'>
                <Text
                  size='title-sm'
                  as='strong'
                >
                  Accento
                </Text>
                <Badge
                  tone='accent'
                  size='2xs'
                >
                  seed
                </Badge>
              </header>

              <div className='accent-card__row'>
              <ColorPicker.Root
                value={accent}
                onChange={(next) => onAccent(next.toString('hex').toLowerCase())}
                swatches={accentSwatches(tokens)}
                maxSwatches={11}
                swatchesLabel='Accent'
              >
                <ColorPicker.Trigger>
                  <ColorPicker.Swatch />
                  <span>{accent.toUpperCase()}</span>
                </ColorPicker.Trigger>
                <ColorPicker.Popover>
                  <ColorPicker.Group>
                    <ColorPicker.Area
                      colorSpace='hsb'
                      xChannel='saturation'
                      yChannel='brightness'
                    >
                      <ColorPicker.Thumb />
                    </ColorPicker.Area>
                    <ColorPicker.Slider
                      colorSpace='hsb'
                      channel='hue'
                      aria-label='Hue'
                    >
                      <ColorPicker.SliderTrack>
                        <ColorPicker.Thumb />
                      </ColorPicker.SliderTrack>
                    </ColorPicker.Slider>
                  </ColorPicker.Group>
                  <ColorPicker.Group>
                    <ColorPicker.Field>
                      <ColorPicker.FieldInput />
                    </ColorPicker.Field>
                    <ColorPicker.Readouts>
                      <ColorPicker.Value />
                      <ColorPicker.Contrast />
                    </ColorPicker.Readouts>
                  </ColorPicker.Group>
                </ColorPicker.Popover>
              </ColorPicker.Root>

                {/* The seed on the things it paints: a swatch is a claim, a button is the evidence. */}
                <div className='accent-card__sample'>
                  <Button size='sm'>New deploy</Button>
                  <Button
                    size='sm'
                    emphasis='soft'
                  >
                    Preview
                  </Button>
                  <Badge tone='accent'>accent</Badge>
                </div>
              </div>

              <Text
                size='body-sm'
                tone='muted'
                className='accent-card__hint'
              >
                Il seed non è uno step: da qui il generatore deriva i dodici.
              </Text>

              <div
                className='accent-ramp'
                aria-hidden='true'
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map((step) => (
                  <span
                    key={step}
                    className='accent-ramp__chip'
                    style={{ background: tokens[`color.accent.${step}`] ?? 'transparent' }}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <div className='preview-split'>
            <section className='preview-panel'>
              <LineChart
                title='Previews, deploys and rollbacks'
                description='Last seven days, production environment · three series from the theme chart scale'
                data={week}
                series={series}
                xKey='day'
                xLabel='Day'
              />
            </section>

            <section className='preview-panel'>
              <header className='preview-panel-head'>
                <Text
                  size='title-sm'
                  as='strong'
                >
                  Attività recente
                </Text>
                <Status
                  size='sm'
                  tone='success'
                  pulse
                >
                  su main
                </Status>
              </header>

              <TimelineList.Root aria-label='Recent activity'>
                {activity.map((entry, index) => (
                  <TimelineList.Item
                    key={entry.title}
                    time={entry.time}
                    title={entry.title}
                    description={entry.description}
                    actor={entry.actor}
                    tone={entry.tone}
                    isLast={index === activity.length - 1}
                  />
                ))}
              </TimelineList.Root>
            </section>
          </div>

          <p className='preview-credits'>
            Composta da 10 famiglie: page, tag, banner, button, metrics card, chart, badge, status, timeline,
            toast.
          </p>
            </>
          )}
        </Page.Content>
      </Page.Root>
    </div>
  );
}
