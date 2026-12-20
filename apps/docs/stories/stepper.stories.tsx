import type { Meta, StoryObj } from '@storybook/react';
import { Stepper, announceStep } from '@patricktabar/redrick-react/stepper';
// `themes/index.css` ships nine families and ember is not one of them, so the comparison loads its two variants itself
// rather than silently rendering in whatever theme the toolbar happens to hold.
import '@patricktabar/redrick-tokens/themes/ember-light.css';
import '@patricktabar/redrick-tokens/themes/ember-dark.css';

const meta = {
  title: 'Navigation/Stepper',
  component: Stepper,
  args: { orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const steps = [
  { title: 'Account', description: 'Email and password', status: 'complete' as const },
  { title: 'Payment', description: 'Card, or invoice', status: 'current' as const },
  { title: 'Review', description: 'One last look', status: 'upcoming' as const },
  { title: 'Done', status: 'upcoming' as const },
];

/** The horizontal sequence: a tick, a filled number, muted numbers, and a line that fills as you pass. */
export const Playground: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: 760 }}>
      <Stepper {...args}>
        {steps.map((step, index) => (
          <Stepper.Step
            key={step.title}
            index={index + 1}
            status={step.status}
            title={step.title}
            description={step.description}
          />
        ))}
      </Stepper>
    </div>
  ),
};

/** Vertical is the one for forms: a description per step, and room for an error that stopped the flow. */
export const Vertical: Story = {
  render: () => (
    <div style={{ maxInlineSize: 320 }}>
      <Stepper orientation='vertical'>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
          description='ada@example.com'
        />
        <Stepper.Step
          index={2}
          status='error'
          title='Payment'
          description='The card was declined — try another one'
        />
        <Stepper.Step
          index={3}
          status='upcoming'
          title='Review'
        />
        <Stepper.Step
          index={4}
          status='upcoming'
          title='Done'
        />
      </Stepper>
    </div>
  ),
};

/** A step is a link only where going back is allowed; the rest are text, because a link to nowhere is worse than
 * no link. */
export const Navigable: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxInlineSize: 720 }}>
      <Stepper>
        <Stepper.Step
          index={1}
          status='complete'
          title='Account'
          href='#account'
        />
        <Stepper.Step
          index={2}
          status='complete'
          title='Payment'
          href='#payment'
        />
        <Stepper.Step
          index={3}
          status='current'
          title='Review'
        />
        <Stepper.Step
          index={4}
          status='upcoming'
          title='Done'
        />
      </Stepper>
      <code style={{ fontSize: 12, color: 'var(--rdk-color-fg-muted)' }}>
        {announceStep(3, 4, 'Review')}
      </code>
    </div>
  ),
};

/**
 * The clearance rule, as a comparison rather than a paragraph: the same bars at 4px and 8px, light and dark, and the cue
 * beside a 12px marker for scale.
 *
 * The numbers printed on each panel are measured, not asserted. A 6px bar carrying `--rdk-elevation-ring-cue` paints
 * **12px tall** and reaches **3px** into each side, so a 4px gap leaves 1px and the halo lands on the neighbour; 8px leaves
 * 5px and it reads as a ring. The halo itself is `rgb(235,212,212)` on `rgb(241,238,237)` in light — real, but too faint to
 * carry the argument alone, which is why the numbers are on the panel.
 *
 * Panel three keeps the pre-fix `#ddd2c0` future segment on purpose, beside the `--rdk-chart-track` one: it documents the
 * inversion the token fixed, so the literal is the only hex here and it is not a colour to copy.
 */
export const RingClearance: Story = {
  render: () => {
    const bars = (gap: number) => (
      <div style={{ display: 'flex', alignItems: 'center', gap }}>
        {['fill', 'fill', 'current', 'future'].map((role, index) => (
          <span
            key={`${role}-${index}`}
            style={{
              blockSize: 6,
              flex: '1 1 0',
              borderRadius: 3,
              // `future` is the track, in both schemes: the token is the point of panel three.
              background: role === 'future' ? 'var(--rdk-chart-track)' : 'var(--rdk-color-accent-9)',
              ...(role === 'current' ? { boxShadow: 'var(--rdk-elevation-ring-cue)' } : null),
            }}
          />
        ))}
      </div>
    );

    const panel = (title: string, note: string, gap: number, dark: boolean) => (
      <div
        data-rdk-theme={dark ? 'ember-dark' : 'ember-light'}
        style={{
          background: 'var(--rdk-color-bg-surface)',
          color: 'var(--rdk-color-neutral-12)',
          padding: '12px 14px',
          borderRadius: 8,
          display: 'grid',
          gap: 8,
        }}
      >
        <strong style={{ fontSize: 11, letterSpacing: '.02em', textTransform: 'uppercase', opacity: 0.6 }}>
          {title}
        </strong>
        {bars(gap)}
        <code style={{ fontSize: 11, color: 'var(--rdk-color-fg-muted)' }}>{note}</code>
        {dark ? (
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 11, color: 'var(--rdk-color-fg-muted)' }}>
            {/* The two tracks side by side: the literal is here to be seen against its fix, not copied. #ddd2c0 is the
             * pre-fix future segment; --rdk-chart-track is what replaced it (10.70:1 for the fills → 13.47:1). */}
            <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <span style={{ inlineSize: 18, blockSize: 6, borderRadius: 3, background: '#ddd2c0' }} />
              pre-fix (literal, do not copy)
            </span>
            <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <span
                style={{ inlineSize: 18, blockSize: 6, borderRadius: 3, background: 'var(--rdk-chart-track)' }}
              />
              <code>--rdk-chart-track</code>
            </span>
          </div>
        ) : null}
      </div>
    );

    return (
      <div style={{ display: 'grid', gap: 12, padding: 4 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {panel('Light · gap-1 (4px)', '12px tall · 1px of the gap left', 4, false)}
          {panel('Light · gap-2 (8px)', '12px tall · 5px of the gap left', 8, false)}
          {panel('Dark · gap-1 (4px)', 'touches the neighbour', 4, true)}
          {panel('Dark · gap-2 (8px)', 'reads as a ring', 8, true)}
        </div>
        <div
          data-rdk-theme='ember-light'
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '12px 14px',
            background: 'var(--rdk-color-bg-surface)',
            color: 'var(--rdk-color-neutral-12)',
            borderRadius: 8,
          }}
        >
          <Stepper label='Scale' orientation='horizontal'>
            <Stepper.Step
              status='complete'
              title='done'
            />
            <Stepper.Step
              status='current'
              title='current'
            />
          </Stepper>
          <div style={{ inlineSize: 120 }}>
            <span
              style={{
                display: 'block',
                blockSize: 6,
                borderRadius: 3,
                background: 'var(--rdk-color-accent-9)',
                boxShadow: 'var(--rdk-elevation-ring-cue)',
              }}
            />
          </div>
          <code style={{ fontSize: 11, color: 'var(--rdk-color-fg-muted)' }}>
            one recipe, two sizes: the marker has air, the bar needs 8px
          </code>
        </div>
      </div>
    );
  },
};
