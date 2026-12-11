import {
  Blockquote,
  Footnote,
  FootnoteList,
  Heading,
  Highlight,
  Mark,
  Text,
  type TextRole,
} from '@patricktabar/redrick-react/typography';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Typography',
  component: Text,
  args: { children: 'The quick brown fox jumps over the lazy dog', size: 'body-md', tone: 'default' },
  argTypes: {
    size: {
      control: 'select',
      options: [
        'display-lg',
        'display-md',
        'display-sm',
        'headline-lg',
        'headline-md',
        'headline-sm',
        'title-lg',
        'title-md',
        'title-sm',
        'body-lg',
        'body-md',
        'body-sm',
        'label-lg',
        'label-md',
        'label-sm',
        'code',
      ],
    },
    tone: { control: 'inline-radio', options: ['default', 'muted', 'subtle', 'accent', 'danger', 'inverse'] },
    numeric: { control: 'boolean' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const ROLES: TextRole[] = [
  'display-lg',
  'display-md',
  'display-sm',
  'headline-lg',
  'headline-md',
  'headline-sm',
  'title-lg',
  'title-md',
  'title-sm',
  'body-lg',
  'body-md',
  'body-sm',
  'label-lg',
  'label-md',
  'label-sm',
  'code',
];

/** The whole Material 3 scale, in order, at real sizes. */
export const Roles: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 10 }}>
      {ROLES.map((role) => (
        <div
          key={role}
          style={{ display: 'grid', gridTemplateColumns: '128px 1fr', gap: 16, alignItems: 'baseline' }}
        >
          <Text
            size='label-md'
            tone='muted'
          >
            {role}
          </Text>
          <Text
            {...args}
            size={role}
          >
            Redrick 0123 — Handgloves
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** Document level and visual size are separate: a sidebar h2 is not a page h2. */
export const HeadingLevels: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      <Heading level={1}>Level 1 → headline-lg</Heading>
      <Heading level={2}>Level 2 → headline-md</Heading>
      <Heading level={3}>Level 3 → headline-sm</Heading>
      <Heading level={4}>Level 4 → title-lg</Heading>
      <Heading level={5}>Level 5 → title-md</Heading>
      <Heading level={6}>Level 6 → title-sm</Heading>
    </div>
  ),
};

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 6 }}>
      {(['default', 'muted', 'subtle', 'accent', 'danger'] as const).map((tone) => (
        <Text
          {...args}
          key={tone}
          tone={tone}
        >
          {tone} — status and emphasis
        </Text>
      ))}
    </div>
  ),
};

export const Numbers: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 6 }}>
      <Text
        {...args}
        numeric
        size='title-lg'
      >
        € 1,248.00
      </Text>
      <Text
        {...args}
        numeric
        size='title-lg'
      >
        € 11,004.00
      </Text>
      <Text
        {...args}
        size='body-md'
      >
        Proportional: 1,248.00 / 11,004.00
      </Text>
    </div>
  ),
};

/**
 * A gradient headline: the text gradient pair (step 11 → 9) is darker than the surface pair, because
 * ink and fill have different contrast floors. One per screen, large type only.
 */
export const GradientHeading: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', maxInlineSize: '34ch' }}>
      <h1
        data-rdk-gradient-text
        style={{ fontSize: '2.5rem', lineHeight: 1.1, fontWeight: 620, margin: 0 }}
      >
        Ship without the ceremony
      </h1>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
        Body copy stays solid: a gradient paragraph is decoration wearing the clothes of emphasis.
      </p>
    </div>
  ),
};

/** Three voices for quoted text: a rule, a quieter tone, a mark. */
export const Quotes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-600)', maxWidth: 560 }}>
      <Blockquote
        variant='rule'
        citation='Edsger W. Dijkstra'
      >
        Simplicity is prerequisite for reliability.
      </Blockquote>
      <Blockquote
        variant='quiet'
        citation='Grace Hopper'
      >
        The most dangerous phrase in the language is “we've always done it this way”.
      </Blockquote>
      <Blockquote
        variant='mark'
        citation='Alan Turing'
      >
        We can only see a short distance ahead, but we can see plenty there that needs to be done.
      </Blockquote>
    </div>
  ),
};

/** A mark is a highlighter: five tints, one meaning. */
export const Marked: Story = {
  render: () => (
    <Text>
      Deploys that <Mark tone='success'>finished</Mark> are green, ones that <Mark tone='warning'>queued</Mark> are
      amber, and the one that <Mark tone='danger'>failed</Mark> is red — <Mark tone='neutral'>neutral</Mark> is
      for anything else worth finding again.
    </Text>
  ),
};

/** A search result, with the query doing the marking. */
export const Highlighted: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 520 }}>
      <Highlight
        text='Deployments are promoted from preview to production by an approver.'
        query='production'
      />
      <Highlight
        text='A build that fails on (main) retries automatically.'
        query='(main)'
      />
    </div>
  ),
};

/** A reference is a link; the notes are a list; the list links back. No JS involved. */
export const Footnotes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', maxWidth: 560 }}>
      <Text>
        Density presets scale every spacing token<Footnote id='1' />, so a compact table keeps the same
        rhythm as a comfortable one.
      </Text>
      <Text>
        Contrast is judged per pair<Footnote id='2' />, not per palette — a token can pass on the canvas and
        fail on a tinted surface.
      </Text>
      <FootnoteList
        items={[
          { id: '1', content: 'Including the control heights, which are derived from the same scale.' },
          { id: '2', content: '4.5:1 for body text, 7:1 for default ink on canvas, 3:1 for boundaries.' },
        ]}
      />
    </div>
  ),
};

/** A real block: a serif title, a body paragraph, and the identifier in mono. */
function TypographyRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 620 }}>
      <Heading
        level={2}
        size='title-lg'
      >
        {copy.type.title}
      </Heading>
      <Text
        as='p'
        size='body-md'
      >
        {copy.type.body}
      </Text>
      <Text
        as='code'
        size='code'
        family='mono'
      >
        {copy.type.code}
      </Text>
    </div>
  );
}

export const RealContent: Story = { render: () => <TypographyRealContent /> };
