/**
 * A study, not a finished page: the Studio shell rebuilt with real families.
 *
 * Every control here is the component a consumer would import — Button, TextField, Switch, Slider,
 * Select, ListBox, Badge, Avatar, Page, CreditCard, Message, PromptInput, Status, ProgressBar — so
 * what you see is the system wearing the layout, not a drawing of it.
 *
 * Areas are not boxed: the canvas and the whitespace do the dividing. Two glass surfaces only — the
 * top bar and the audit — and nothing else pretends to be a card.
 */
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import { CreditCard } from '@patricktabar/redrick-react/credit-card';
import { Message } from '@patricktabar/redrick-react/message';
import { Page } from '@patricktabar/redrick-react/page';
import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import { PromptInput } from '@patricktabar/redrick-react/prompt-input';
import { Select } from '@patricktabar/redrick-react/select';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Status } from '@patricktabar/redrick-react/status';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Tabs } from '@patricktabar/redrick-react/tabs';
import { TextField } from '@patricktabar/redrick-react/text-field';
import type { Meta, StoryObj } from '@storybook/react';
import './studio-shell.css';

const meta = { title: 'Studio/Shell', parameters: { layout: 'fullscreen' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const STEPS = [
  ['#ffffff', '#1a1512', '1', '1.0'],
  ['#fff4f3', '#1a1512', '2', '1.1'],
  ['#ffe9e7', '#1a1512', '3', '1.1'],
  ['#ffdedc', '#1a1512', '4', '1.2'],
  ['#ffbfbb', '#1a1512', '5', '1.5'],
  ['#ffa6a1', '#1a1512', '6', '1.8'],
  ['#fe716f', '#1a1512', '7', '2.7'],
  ['#e44349', '#1a1512', '8', '4.0'],
  ['#c33a3f', '#ffffff', '9', '5.2'],
  ['#a63638', '#ffffff', '10', '6.5'],
  ['#8e3334', '#ffffff', '11', '7.7'],
  ['#290003', '#ffffff', '12', '18.9'],
] as const;

const SEEDS = [
  ['accent', '#c33a3f'],
  ['neutral', '#fbf7f4'],
  ['danger', '#b4232c'],
  ['success', '#2f7a52'],
  ['warning', '#c98a24'],
  ['info', '#356f9e'],
] as const;

const PAIRS: Array<[string, string, boolean]> = [
  ['Canvas / body', '16.4', true],
  ['Raised / body', '13.1', true],
  ['Accent 9 / on-accent', '5.2', true],
  ['Muted / muted-fg', '7.2', true],
  ['Border / canvas', '1.2', true],
  ['Accent 11 / canvas', '5.9', true],
  ['Success 9 / canvas', '4.9', true],
  ['Warning 9 / canvas', '3.9', false],
  ['Danger 9 / canvas', '5.1', true],
];

const TEAM: Array<[string, string, string, 'success' | 'warning' | 'neutral', string]> = [
  ['https://i.pravatar.cc/96?img=12', 'Sophie Johnson', 'Design', 'success', 'Active'],
  ['https://i.pravatar.cc/96?img=32', 'Marcus Reed', 'Engineering', 'warning', 'On call'],
  ['https://i.pravatar.cc/96?img=44', 'Aiko Tanaka', 'Docs', 'neutral', 'Away'],
];

function Knob({
  label,
  value,
  min,
  max,
  step,
  unit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
}) {
  return (
    <div className='sh-control'>
      <Slider.Root
        aria-label={`${label} (${unit})`}
        defaultValue={value}
        minValue={min}
        maxValue={max}
        step={step}
        formatOptions={
          step < 1
            ? { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }
            : { style: 'decimal', maximumFractionDigits: 0 }
        }
      >
        <Slider.Label>{label}</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider.Root>
    </div>
  );
}

function Shell() {
  return (
    <div className='sh-canvas'>
      <img className='sh-octopus' src='./img/octopus.png' alt='' aria-hidden='true' />

      <header className='sh-top'>
        <span className='sh-brand'>
          <b>
            Red<i>rick</i>
          </b>
          <span className='sh-crumb'>Studio</span>
        </span>

        <div className='sh-bar'>
          <span style={{ inlineSize: 148 }}>
            <Select.Root aria-label='Theme' defaultSelectedKey='redrick' size='sm'>
              <Select.Trigger>
                <Select.Value />
              </Select.Trigger>
              <Select.Popover>
                <Select.List>
                  <Select.Item id='redrick'>Redrick</Select.Item>
                  <Select.Item id='atelier'>Atelier</Select.Item>
                  <Select.Item id='kanagawa'>Kanagawa</Select.Item>
                  <Select.Item id='rose-pine'>Rosé Pine</Select.Item>
                </Select.List>
              </Select.Popover>
            </Select.Root>
          </span>
          <span className='sh-seg'>
            <span data-on>Light</span>
            <span>Dark</span>
          </span>
          <span className='sh-seg'>
            <span data-on>Full</span>
            <span>Tablet</span>
            <span>Mobile</span>
          </span>
          <Button emphasis='outline' size='sm'>
            Copy CSS
          </Button>
          <Button size='sm'>Export theme</Button>
        </div>
      </header>

      <div className='sh-shell'>
        <aside className='sh-rail'>
          <div className='sh-sect'>
            <h6>Palette</h6>
            <div className='sh-seeds'>
              {SEEDS.map(([name, hex]) => (
                <div className='sh-seed' key={name}>
                  <i style={{ background: hex }} />
                  <span className='sh-seed-name'>{name}</span>
                  <TextField.Root size='sm' defaultValue={hex} aria-label={name}>
                    <TextField.Control />
                  </TextField.Root>
                </div>
              ))}
            </div>
          </div>

          <div className='sh-sect'>
            <h6>Shape &amp; density</h6>
            <Knob label='Tint %' value={35} min={0} max={100} step={1} unit='percent' />
            <Knob label='Radius · px' value={8} min={0} max={24} step={1} unit='px' />
            <Knob label='Density · %' value={100} min={80} max={120} step={1} unit='percent' />
          </div>

          <div className='sh-sect'>
            <h6>Type</h6>
            <div className='sh-slots'>
              <span>sans</span>
              <span>serif</span>
              <span>mono</span>
            </div>
            <div className='sh-roles'>
              {['Display', 'Headline', 'Title', 'Body', 'Label', 'Code'].map((role, index) => (
                <span key={role} data-pinned={index === 1 || undefined}>
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className='sh-sect'>
            <h6>Presets</h6>
            <div className='sh-presets'>
              <span data-on>Redrick</span>
              <span>Atelier</span>
              <span>Kanagawa</span>
              <span>Rosé Pine</span>
              <span>Forest</span>
              <span>Ember</span>
              <span>Ocean</span>
              <span>Plum</span>
              <span>Slate</span>
              <span>Sand</span>
              <span>Crimson</span>
              <span>Jade</span>
              <span>Violet</span>
              <span>Graphite</span>
            </div>
          </div>
        </aside>

        <main className='sh-stage'>
          <section className='sh-ramp'>
            <div className='sh-ramp-head'>
              <b>Accent · 12 steps</b>
              <span>ratios measured against the canvas</span>
            </div>
            <div className='sh-steps'>
              {STEPS.map(([bg, ink, n, ratio]) => (
                <div className='sh-step' key={n}>
                  <div className='sh-step-chip' style={{ background: bg, color: ink }}>
                    {n}
                  </div>
                  <span className='sh-step-ratio'>{ratio}</span>
                </div>
              ))}
            </div>
            <div className='sh-legend'>
              <span>1–2 backgrounds</span>
              <span>3–5 interactive</span>
              <span>6–8 borders</span>
              <span>9–10 solid</span>
              <span>11–12 text</span>
            </div>
          </section>

          <section className='sh-preview'>
            <Page.Header
              eyebrow='Console'
              title='Deployments'
              description='Every build of the preview app, in the theme you are editing.'
              metadata={
                <>
                  <Status tone='success' label='Live' pulse />
                  <Badge tone='success' size='xs'>
                    0.27.1
                  </Badge>
                  <Badge tone='neutral' size='xs' emphasis='outline'>
                    main
                  </Badge>
                </>
              }
              actions={
                <>
                  <Button emphasis='outline' size='sm'>
                    Roll back
                  </Button>
                  <Button size='sm'>Deploy</Button>
                </>
              }
              tabs={
                <Tabs.Root defaultSelectedKey='console' size='sm'>
                  <Tabs.List aria-label='Preview page'>
                    <Tabs.Tab id='console'>Console</Tabs.Tab>
                    <Tabs.Tab id='dashboard'>Dashboard</Tabs.Tab>
                    <Tabs.Tab id='settings'>Settings</Tabs.Tab>
                  </Tabs.List>
                </Tabs.Root>
              }
            />

            <div className='sh-block'>
              <div className='sh-field-row'>
                <TextField.Root defaultValue='feat/radius-scale' size='sm'>
                  <TextField.Label>Branch</TextField.Label>
                  <TextField.Control />
                </TextField.Root>
                <span style={{ inlineSize: 148 }}>
                  <Select.Root aria-label='Environment' defaultSelectedKey='preview' size='sm'>
                    <Select.Trigger>
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Popover>
                      <Select.List>
                        <Select.Item id='preview'>Preview</Select.Item>
                        <Select.Item id='staging'>Staging</Select.Item>
                        <Select.Item id='production'>Production</Select.Item>
                      </Select.List>
                    </Select.Popover>
                  </Select.Root>
                </span>
                <span className='sh-inline-switch'>
                  <Switch defaultSelected size='sm'>
                    Auto-deploy
                  </Switch>
                </span>
              </div>

              <div className='sh-progress'>
                <ProgressBar aria-label='Build' value={68} label='Build · 1m 12s' showValue tone='accent' />
              </div>
            </div>

            <div className='sh-split'>
              <div className='sh-ai'>
                <h6>Assistant</h6>
                <Message
                  side='start'
                  name='Redrick agent'
                  meta='just now'
                  avatar={
                    <Avatar.Root size='xs'>
                      <Avatar.Image src='https://i.pravatar.cc/96?img=5' alt='' />
                      <Avatar.Fallback>RA</Avatar.Fallback>
                    </Avatar.Root>
                  }
                >
                  Accent-11 is 5.9:1 on the canvas — AA for body text. Warning-9 is the one that fails: 3.9.
                </Message>
                <PromptInput
                  aria-label='Ask the studio'
                  placeholder='Make the audit pass without moving the accent'
                  onSubmit={() => undefined}
                />
              </div>

              <div className='sh-side'>
                <h6>Team</h6>
                <div className='sh-people'>
                  {TEAM.map(([src, name, role, tone, label]) => (
                    <div className='sh-person' key={name}>
                      <Avatar.Root size='sm'>
                        <Avatar.Image src={src} alt='' />
                        <Avatar.Fallback>{name.slice(0, 1)}</Avatar.Fallback>
                      </Avatar.Root>
                      <span className='sh-person-name'>
                        {name}
                        <i>{role}</i>
                      </span>
                      <Status tone={tone} size='sm' label={label} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className='sh-billing'>
              <h6>Payment method</h6>
              <div className='sh-billing-row'>
                <CreditCard
                  number='4242 4242 4242 4242'
                  expiry='04/29'
                  holder='PATRICK TABARELLI'
                  brand='visa'
                />
                <div className='sh-billing-note'>
                  <Badge tone='success' size='xs'>
                    Default
                  </Badge>
                  <span>Visa ending 4242 · renews 04/29</span>
                  <Button emphasis='ghost' size='xs'>
                    Change
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </main>

        <aside className='sh-audit'>
          <div className='sh-audit-head'>
            <h6>Contrast</h6>
            <span>
              9 pairs · 8 pass · <b className='sh-fail'>1 fails</b>
            </span>
          </div>

          <div className='sh-pairs'>
            {PAIRS.map(([label, ratio, pass]) => (
              <div className='sh-pair' key={label} data-fail={!pass || undefined}>
                <span>{label}</span>
                <b>{ratio}</b>
              </div>
            ))}
          </div>

          <div className='sh-nudge'>
            <b>One nudge</b>
            <span>Warning-9 on canvas is 3.9:1. Step 10 gives 4.6:1 and keeps the hue.</span>
            <Button emphasis='outline' size='xs'>
              Apply step 10
            </Button>
          </div>

          <div className='sh-tokens'>
            <h6>Tokens · 6 of 412</h6>
            {[
              ['--rdk-color-accent-9', '#c33a3f'],
              ['--rdk-color-accent-11', '#8e3334'],
              ['--rdk-color-bg-canvas', '#fbf8f2'],
              ['--rdk-color-bg-raised', '#ffffff'],
              ['--rdk-color-border-subtle', '#e7ded5'],
              ['--rdk-color-warning-9', '#c98a24'],
            ].map(([name, value]) => (
              <div className='sh-token' key={name}>
                <span>{name}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>

          <div className='sh-export'>
            <span>Export is held until the audit passes.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export const Workspace: Story = { render: () => <Shell /> };
