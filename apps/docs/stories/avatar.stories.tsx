import {
  Avatar,
  AVATAR_PRESENCES,
  AVATAR_SHAPES,
  AVATAR_SIZES,
  AVATAR_PATTERNS,
  AVATAR_TONES,
  AVATAR_VARIANTS,
  type AvatarRootProps,
} from '@patricktabar/redrick-react/avatar';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Content/Avatar',
  component: Avatar.Root,
  args: { size: 'md', shape: 'circle' },
  argTypes: controls({
    size: AVATAR_SIZES,
    shape: AVATAR_SHAPES,
    presence: AVATAR_PRESENCES,
    tone: AVATAR_TONES,
    variant: AVATAR_VARIANTS,
    children: { type: 'ReactNode' },
  }),
} satisfies Meta<typeof Avatar.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const ada = (args: Pick<AvatarRootProps, 'size' | 'shape' | 'presence'>) => (
  <Avatar.Root {...args}>
    <Avatar.Image
      src='https://i.pravatar.cc/96?img=12'
      alt='Ada Lovelace'
    />
    <Avatar.Fallback>AL</Avatar.Fallback>
  </Avatar.Root>
);

export const Playground: Story = { render: (args) => ada(args) };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <div
          key={size}
          style={{ display: 'grid', gap: 8, justifyItems: 'center' }}
        >
          {ada({ size })}
          <span>{size}</span>
        </div>
      ))}
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      {ada({ shape: 'circle' })}
      {ada({ shape: 'rounded' })}
      <Avatar.Root shape='rounded'>
        <Avatar.Fallback>R</Avatar.Fallback>
      </Avatar.Root>
    </div>
  ),
};

export const Fallback: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Avatar.Root aria-label='Ada Lovelace'>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
      <Avatar.Root aria-label='Grace Hopper'>
        <Avatar.Image
          src='/does-not-exist.jpg'
          alt='Grace Hopper'
        />
        <Avatar.Fallback>GH</Avatar.Fallback>
      </Avatar.Root>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <Avatar.Group aria-label='Reviewers'>
      {['AL', 'GH', 'LJ', 'EA'].map((initials) => (
        <Avatar.Root key={initials}>
          <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar.Root>
      ))}
    </Avatar.Group>
  ),
};

export const InContext: Story = {
  render: () => (
    <ul style={{ display: 'grid', gap: 12, listStyle: 'none', margin: 0, padding: 0, maxWidth: 320 }}>
      {[
        { initials: 'AL', name: 'Ada Lovelace', role: 'Owner' },
        { initials: 'GH', name: 'Grace Hopper', role: 'Engineering' },
        { initials: 'EA', name: 'Emily Adams', role: 'Design' },
      ].map((person) => (
        <li
          key={person.name}
          style={{ display: 'flex', gap: 12, alignItems: 'center' }}
        >
          <Avatar.Root>
            <Avatar.Fallback>{person.initials}</Avatar.Fallback>
          </Avatar.Root>
          <div>
            <strong style={{ display: 'block' }}>{person.name}</strong>
            <span>{person.role}</span>
          </div>
        </li>
      ))}
    </ul>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <Avatar.Root>
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
      <Avatar.Group aria-label='Reviewers'>
        <Avatar.Root>
          <Avatar.Fallback>GH</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root>
          <Avatar.Fallback>LJ</Avatar.Fallback>
        </Avatar.Root>
      </Avatar.Group>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Initials are decorative: the name lives in the adjacent text, not in a duplicate announcement.
    const fallback = canvasElement.querySelector('.rdk-avatar__fallback');
    if (fallback?.getAttribute('aria-hidden') !== 'true') throw new Error('fallback must be aria-hidden');
    if (!canvasElement.querySelector('[role="group"][aria-label="Reviewers"]')) {
      throw new Error('the avatar group needs an accessible name');
    }
  },
};

/** The four states of a person. The dot is decoration; the word is the name a screen reader hears. */
export const Presence: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', alignItems: 'center' }}>
      {AVATAR_PRESENCES.map((presence) => (
        <Avatar.Root
          key={presence}
          size='lg'
          presence={presence}
        >
          <Avatar.Fallback>AL</Avatar.Fallback>
        </Avatar.Root>
      ))}
    </div>
  ),
};

/** Three people on a real project: initials, name, and the role that explains why they are on it. */
function AvatarRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      {copy.people.map((person) => (
        <div
          key={person.name}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)' }}
        >
          <Avatar.Root size='md'>
            <Avatar.Fallback>{person.initials}</Avatar.Fallback>
          </Avatar.Root>
          <div style={{ display: 'grid' }}>
            <span>{person.name}</span>
            <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
              {person.role}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export const RealContent: Story = { render: () => <AvatarRealContent /> };

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      {AVATAR_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <Avatar.Root tone='accent' variant={variant}>
            <Avatar.Fallback>AL</Avatar.Fallback>
          </Avatar.Root>
          <span>{variant}</span>
        </div>
      ))}
    </div>
  ),
};

export const Generated: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      {AVATAR_PATTERNS.map((pattern) => (
        <div key={pattern} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {['ada@redrick.dev', 'grace@redrick.dev', 'alan@redrick.dev', 'linus@redrick.dev'].map((seed) => (
            <Avatar.Root key={seed} tone='accent' variant='solid' aria-label={seed}>
              <Avatar.Generated seed={seed} pattern={pattern} />
            </Avatar.Root>
          ))}
          <span>{pattern}</span>
        </div>
      ))}
    </div>
  ),
};

