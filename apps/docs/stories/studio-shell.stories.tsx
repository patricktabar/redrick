/**
 * A study, not a finished page: the Studio shell rebuilt with real families.
 *
 * Every control here is the component a consumer would import — Button, TextField, Switch, Slider,
 * Select, ListBox, Badge, Avatar, Card — so what you see is the system wearing the layout, not a
 * drawing of it. The only hand-written parts are the canvas, the grid and the ramp strip.
 */
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Badge } from '@patricktabar/redrick-react/badge';
import { Button } from '@patricktabar/redrick-react/button';
import { Card } from '@patricktabar/redrick-react/card';
import { ListBox } from '@patricktabar/redrick-react/list-box';
import { Select } from '@patricktabar/redrick-react/select';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Switch } from '@patricktabar/redrick-react/switch';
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

const PEOPLE = [
  ['https://i.pravatar.cc/96?img=12', 'Sophie Johnson', 'sophie@redrick.dev', true],
  ['https://i.pravatar.cc/96?img=32', 'Marcus Reed', 'marcus@redrick.dev', false],
  ['https://i.pravatar.cc/96?img=44', 'Aiko Tanaka', 'aiko@redrick.dev', true],
] as const;

function Knob({ label, value, min, max, step, unit }: { label: string; value: number; min: number; max: number; step: number; unit: string }) {
  return (
    <div className='sh-control'>
      <Slider.Root
        aria-label={`${label} (${unit})`}
        defaultValue={value}
        minValue={min}
        maxValue={max}
        step={step}
        formatOptions={step < 1 ? { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 } : { style: 'decimal', maximumFractionDigits: 0 }}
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
      <header className='sh-top'>
        <span className='sh-brand'>
          <img src='./img/octopus.png' alt='' />
          <b>Red<i>rick</i></b>
          <span className='sh-crumb'>Studio</span>
        </span>

        <span />

        <div className='sh-bar'>
          <span style={{ inlineSize: 150 }}>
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
          <span className='sh-seg'><span data-on>Light</span><span>Dark</span></span>
          <span className='sh-seg'><span data-on>Full</span><span>Tablet</span><span>Mobile</span></span>
          <Button emphasis='outline' size='sm'>Copy CSS</Button>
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
            <Knob label='Tint %' value={35} min={0} max={100} step={1} unit='35% cast' />
            <Knob label='Accent alias · step' value={0} min={0} max={12} step={1} unit='none' />
          </div>

          <div className='sh-sect'>
            <h6>Shape &amp; density</h6>
            <Knob label='Radius · px' value={8} min={0} max={24} step={1} unit='8px' />
            <Knob label='Density · %' value={100} min={80} max={120} step={1} unit='1.00×' />
            <Knob label='Type scale · %' value={100} min={90} max={115} step={1} unit='body 15.0px' />
          </div>

          <div className='sh-sect'>
            <h6>Quick shapes</h6>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button emphasis='ghost' size='sm'>Sharp</Button>
              <Button emphasis='soft' size='sm'>Default</Button>
              <Button emphasis='ghost' size='sm'>Round</Button>
            </div>
          </div>

          <div className='sh-sect'>
            <h6>Type pairing</h6>
            <div style={{ display: 'grid', gap: 8 }}>
              <Select.Root aria-label='Sans' defaultSelectedKey='instrument' size='sm'>
                <Select.Trigger><Select.Value /></Select.Trigger>
                <Select.Popover><Select.List>
                  <Select.Item id='instrument'>Instrument Sans</Select.Item>
                  <Select.Item id='inter'>Inter</Select.Item>
                </Select.List></Select.Popover>
              </Select.Root>
              <Select.Root aria-label='Serif' defaultSelectedKey='source' size='sm'>
                <Select.Trigger><Select.Value /></Select.Trigger>
                <Select.Popover><Select.List>
                  <Select.Item id='source'>Source Serif 4</Select.Item>
                  <Select.Item id='newsreader'>Newsreader</Select.Item>
                </Select.List></Select.Popover>
              </Select.Root>
              <Select.Root aria-label='Mono' defaultSelectedKey='jb' size='sm'>
                <Select.Trigger><Select.Value /></Select.Trigger>
                <Select.Popover><Select.List>
                  <Select.Item id='jb'>JetBrains Mono</Select.Item>
                  <Select.Item id='geist'>Geist Mono</Select.Item>
                </Select.List></Select.Popover>
              </Select.Root>
            </div>
          </div>
        </aside>

        <main className='sh-stage'>
          <section className='sh-ramp'>
            <div className='sh-ramp-head'><b>Accent · 12 steps</b><span>ratios against canvas</span></div>
            <div className='sh-steps'>
              {STEPS.map(([bg, ink, n, r]) => (
                <div className='sh-step' key={n} style={{ background: bg }}>
                  <b style={{ color: ink }}>{n}</b>
                  <span style={{ color: ink }}>{r}</span>
                </div>
              ))}
            </div>
            <div className='sh-legend'>
              <span>1–2 backgrounds</span><span>3–5 interactive</span><span>6–8 borders</span><span>9–10 solid</span><span>11–12 text</span>
            </div>
          </section>

          <section className='sh-preview'>
            <div className='sh-col'>
              <Card>
                <Card.Header
                  eyebrow='Workspace'
                  title='Your team'
                  description='4 of 12 seats'
                  actions={<Button emphasis='soft' size='sm'>Invite</Button>}
                />
                <Card.Body>
                  <div className='sh-people'>
                    {PEOPLE.map(([src, name, mail, online]) => (
                      <div className='sh-person' key={mail}>
                        <Avatar.Root size='sm' presence={online ? 'online' : 'away'}>
                          <Avatar.Image src={src} alt='' />
                          <Avatar.Fallback>{name.slice(0, 1)}</Avatar.Fallback>
                        </Avatar.Root>
                        <span style={{ minInlineSize: 0 }}>
                          {name}
                          <small>{mail}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header
                  eyebrow='Last 30 days'
                  title='Revenue'
                  description='$350,000 · +12.4%'
                  actions={<Badge tone='success' size='xs'>live</Badge>}
                />
                <Card.Body>
                  <svg viewBox='0 0 320 56' width='100%' height='56' aria-hidden='true'>
                    <defs>
                      <linearGradient id='rev' x1='0' y1='0' x2='0' y2='1'>
                        <stop offset='0%' stopColor='var(--rdk-color-accent-9)' stopOpacity='0.26' />
                        <stop offset='100%' stopColor='var(--rdk-color-accent-9)' stopOpacity='0' />
                      </linearGradient>
                    </defs>
                    <path d='M0,44 C28,40 40,28 66,30 C92,32 104,44 130,38 C156,32 168,14 194,16 C220,18 232,32 258,24 C284,16 300,8 320,6 L320,56 L0,56 Z' fill='url(#rev)' />
                    <path d='M0,44 C28,40 40,28 66,30 C92,32 104,44 130,38 C156,32 168,14 194,16 C220,18 232,32 258,24 C284,16 300,8 320,6' fill='none' stroke='var(--rdk-color-accent-9)' strokeWidth='1.5' />
                  </svg>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header eyebrow='Last 30 days' title='Deployments' />
                <Card.Body>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {[
                      ['main', '1m 12s', 'Ready', 'success'],
                      ['feat/radius', '48s', 'Building', 'warning'],
                      ['chore/docs', '2m 04s', 'Failed', 'danger'],
                    ].map(([branch, took, state, tone]) => (
                      <div
                        key={branch}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0,1fr) auto auto',
                          alignItems: 'center',
                          gap: 10,
                          padding: '6px 0',
                          borderBlockEnd: '1px solid var(--rdk-color-border-subtle)',
                        }}
                      >
                        <code style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 11 }}>{branch}</code>
                        <span style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 10.5, color: 'var(--rdk-color-fg-muted)' }}>{took}</span>
                        <Badge tone={tone as 'success' | 'warning' | 'danger'} size='xs'>{state}</Badge>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </div>

            <div className='sh-col'>
              <div className='sh-credit'>
                <div className='top'><span>Redrick</span><span>virtual</span></div>
                <div className='chip' />
                <div className='num'>4702 •••• •••• 1188</div>
                <div className='row'><span>SOPHIE JOHNSON</span><span>09/28</span></div>
              </div>

              <Card>
                <Card.Header eyebrow='Live' title='Recent activity' />
                <Card.Body>
                  <div style={{ display: 'grid', gap: 9 }}>
                    {[
                      ['https://i.pravatar.cc/96?img=12', 'Sophie', 'pushed to', 'main', '2m'],
                      ['https://i.pravatar.cc/96?img=32', 'Marcus', 'opened', 'feat/radius', '14m'],
                      ['https://i.pravatar.cc/96?img=44', 'Aiko', 'reverted', 'main', '1h'],
                    ].map(([src, who, verb, branch, when]) => (
                      <div key={branch + who} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr) auto', alignItems: 'center', gap: 9 }}>
                        <Avatar.Root size='xs'>
                          <Avatar.Image src={src} alt='' />
                          <Avatar.Fallback>{who.slice(0, 1)}</Avatar.Fallback>
                        </Avatar.Root>
                        <span style={{ fontSize: 12, minInlineSize: 0 }}>
                          {who} {verb} <code style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 10.5 }}>{branch}</code>
                        </span>
                        <span style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 10, color: 'var(--rdk-color-fg-muted)' }}>{when}</span>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header eyebrow='Ships on merge' title='New deployment' />
                <Card.Body>
                  <div className='sh-form'>
                    <TextField.Root size='sm' defaultValue='Sophie Johnson' aria-label='Full name'>
                      <TextField.Label>Full name</TextField.Label>
                      <TextField.Control />
                    </TextField.Root>
                    <TextField.Root size='sm' defaultValue='hunter2hunter2' aria-label='Password'>
                      <TextField.Label>Password</TextField.Label>
                      <TextField.Control type='password' />
                    </TextField.Root>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                      <Switch defaultSelected size='sm'>Push</Switch>
                      <Switch size='sm'>Email</Switch>
                    </div>
                    <Button size='sm'>New deployment</Button>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </section>
        </main>

        <aside className='sh-audit'>
          <div className='sh-sect'>
            <h6>Contrast</h6>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBlockEnd: 8 }}>
              <b style={{ fontFamily: 'var(--rdk-font-family-serif)', fontSize: 24, fontWeight: 500 }}>9</b>
              <span style={{ fontSize: 11, color: 'var(--rdk-color-fg-muted)' }}>pairs pass AA</span>
            </div>
            <div className='sh-pairs'>
              {[
                ['accent on canvas', '5.2:1', 'AA'],
                ['body on canvas', '14.8:1', 'AAA'],
                ['muted on canvas', '4.9:1', 'AA'],
                ['on-fill on accent', '4.6:1', 'AA'],
                ['danger on canvas', '5.1:1', 'AA'],
              ].map(([pair, ratio, mark]) => (
                <div className='sh-pair' key={pair}>
                  <span>{pair}</span>
                  <code>{ratio}</code>
                  <Badge tone={mark === 'AAA' ? 'success' : 'neutral'} size='xs'>{mark}</Badge>
                </div>
              ))}
              <div className='sh-pair'>
                <span>border on canvas</span>
                <code>1.4:1</code>
                <Badge tone='neutral' size='xs'>decor</Badge>
              </div>
            </div>
          </div>

          <div className='sh-sect'>
            <h6>Export</h6>
            <div style={{ display: 'grid', gap: 4, fontFamily: 'var(--rdk-font-family-mono)', fontSize: 10, color: 'var(--rdk-color-fg-muted)' }}>
              <span>tokens.css · 4.1 kB</span>
              <span>theme.json · 1.2 kB</span>
              <span>contrast.md · 0.9 kB</span>
            </div>
          </div>
        </aside>
      </div>

      {/* The theme list, open, as a real ListBox rather than a picture of one. */}
      <div className='sh-pop'>
        <ListBox.Root aria-label='Themes' selectionMode='single' defaultSelectedKeys={['redrick']}>
          <ListBox.Item id='redrick' textValue='Redrick'>
            <span className='sh-item'>
              <span className='sh-dots'><i style={{ background: '#c33a3f' }} /><i style={{ background: '#fbf7f4' }} /></span>
              <span><span className='name'>Redrick</span> <span className='meta'>#fbf7f4 · #c33a3f</span></span>
              <span className='rr'>5.2:1</span>
            </span>
          </ListBox.Item>
          <ListBox.Item id='atelier' textValue='Atelier'>
            <span className='sh-item'>
              <span className='sh-dots'><i style={{ background: '#b0899c' }} /><i style={{ background: '#fbf7f6' }} /></span>
              <span><span className='name'>Atelier</span> <span className='meta'>#fbf7f6 · #b0899c</span></span>
              <span className='rr'>4.9:1</span>
            </span>
          </ListBox.Item>
          <ListBox.Item id='kanagawa' textValue='Kanagawa'>
            <span className='sh-item'>
              <span className='sh-dots'><i style={{ background: '#5f76a8' }} /><i style={{ background: '#f2f4f7' }} /></span>
              <span><span className='name'>Kanagawa</span> <span className='meta'>#f2f4f7 · #5f76a8</span></span>
              <span className='rr'>6.1:1</span>
            </span>
          </ListBox.Item>
          <ListBox.Item id='rose-pine' textValue='Rosé Pine'>
            <span className='sh-item'>
              <span className='sh-dots'><i style={{ background: '#e0a3a0' }} /><i style={{ background: '#faf4f2' }} /></span>
              <span><span className='name'>Rosé Pine</span> <span className='meta'>#faf4f2 · #e0a3a0</span></span>
              <span className='rr'>3.1:1</span>
            </span>
          </ListBox.Item>
        </ListBox.Root>
      </div>
    </div>
  );
}

export const Workspace: Story = { render: () => <Shell /> };
