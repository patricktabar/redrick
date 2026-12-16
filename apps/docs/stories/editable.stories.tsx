import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Editable, EDITABLE_ACTIVATION, EDITABLE_SUBMIT } from '@patricktabar/redrick-react/editable';

const meta = {
  title: 'Forms/Editable',
  component: Editable,
  args: {
    activationMode: 'click',
    submitMode: 'both',
    selectOnFocus: true,
    multiline: false,
  },
  argTypes: {
    activationMode: { control: 'inline-radio', options: EDITABLE_ACTIVATION },
    submitMode: { control: 'inline-radio', options: EDITABLE_SUBMIT },
    selectOnFocus: { control: 'boolean' },
    multiline: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    isReadOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof Editable>;

export default meta;
type Story = StoryObj<typeof meta>;

const title = { fontFamily: 'var(--rdk-font-family-display-sm, var(--rdk-font-family-title-lg))', fontSize: '1.5rem', fontWeight: 600 } as const;

/** The case this family exists for: a document title that becomes a field where it stands. */
export const DocumentTitle: Story = {
  render: (args) => (
    <div style={{ display: 'grid', maxInlineSize: 620, gap: 14 }}>
      <span style={{ ...title, color: 'var(--rdk-color-fg-muted)', fontSize: '0.8rem', fontWeight: 500 }}>
        Quarterly review — 2026
      </span>
      <Editable
        {...args}
        defaultValue='Q4 review: what we shipped'
        aria-label='Document title'
      >
        <Editable.Preview style={title} />
        <Editable.Input style={title} />
      </Editable>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        Edited 14 minutes ago · 3 collaborators
      </p>
    </div>
  ),
};

/** With the explicit controls: the pencil, the save and the cancel. */
export const WithControls: Story = {
  render: () => (
    <div style={{ display: 'grid', maxInlineSize: 480, gap: 12 }}>
      <Editable defaultValue='Design system audit'>
        <Editable.Label>Project name</Editable.Label>
        <Editable.Preview style={{ fontSize: '1.125rem', fontWeight: 600 }} />
        <Editable.Input style={{ fontSize: '1.125rem', fontWeight: 600 }} />
        <Editable.Controls>
          <Editable.Submit>Save</Editable.Submit>
          <Editable.Cancel>Cancel</Editable.Cancel>
        </Editable.Controls>
      </Editable>
    </div>
  ),
};

/**
 * The three sizes, side by side. They change the save and cancel controls, not the text: the preview and the
 * field inherit whatever type you put around them, so a title stays a title while being edited.
 */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxInlineSize: 420 }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Editable key={size} defaultValue={`Size ${size}`} size={size}>
          <Editable.Preview />
          <Editable.Input />
          <Editable.Controls>
            <Editable.Submit>Save</Editable.Submit>
            <Editable.Cancel>Cancel</Editable.Cancel>
          </Editable.Controls>
        </Editable>
      ))}
    </div>
  ),
};

/** A field-sized editable, in a line of prose: it inherits the paragraph's type. */
export const Inline: Story = {
  render: () => (
    <p style={{ margin: 0, maxInlineSize: 560, lineHeight: 1.7 }}>
      The project is called{' '}
      <Editable defaultValue='Redrick' activationMode='click'>
        <Editable.Preview
          style={{
            fontWeight: 600,
            textDecoration: 'underline dotted',
            textUnderlineOffset: '3px',
            textDecorationColor: 'color-mix(in oklch, currentColor 35%, transparent)',
          }}
        />
        <Editable.Input style={{ fontWeight: 600 }} />
      </Editable>{' '}
      and it ships nine packages.
    </p>
  ),
};

/** Multiline: Enter breaks the line, Cmd/Ctrl+Enter commits. */
export const Multiline: Story = {
  render: () => (
    <div style={{ display: 'grid', maxInlineSize: 520, gap: 10 }}>
      <Editable
        multiline
        defaultValue='Nine packages, one version. The banner draws the octopus in the console.'
        aria-label='Description'
      >
        <Editable.Preview style={{ lineHeight: 1.6 }} />
        <Editable.Input style={{ lineHeight: 1.6 }} />
      </Editable>
      <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        Enter goes to a new line · ⌘/Ctrl + Enter saves
      </span>
    </div>
  ),
};

/** A validation that refuses: the editor stays open with the reason, instead of closing on a bad value. */
function ValidationDemo() {
  const [value, setValue] = useState('untitled');
  return (
    <div style={{ display: 'grid', maxInlineSize: 460, gap: 10 }}>
      <Editable
        value={value}
        onCommit={setValue}
        onValidate={(next) => (next.trim().length < 3 ? 'Give it at least three characters' : undefined)}
      >
        <Editable.Preview style={{ fontSize: '1.125rem', fontWeight: 600 }} />
        <Editable.Input style={{ fontSize: '1.125rem', fontWeight: 600 }} />
      </Editable>
      <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        Committed value: {value}
      </span>
    </div>
  );
}

export const Validation: Story = {
  render: () => <ValidationDemo />,
};

/** Double click, like a file name. And a disabled one, which is still readable. */
export const Activation: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxInlineSize: 460 }}>
      <Editable
        activationMode='dblclick'
        defaultValue='Double-click to rename'
        aria-label='File name'
      >
        <Editable.Preview style={{ fontFamily: 'var(--rdk-font-family-mono-md)', fontSize: '0.9375rem' }} />
        <Editable.Input style={{ fontFamily: 'var(--rdk-font-family-mono-md)', fontSize: '0.9375rem' }} />
      </Editable>
      <Editable
        isDisabled
        defaultValue='Locked by the owner'
        aria-label='Locked title'
      >
        <Editable.Preview style={{ fontSize: '1rem', fontWeight: 600 }} />
        <Editable.Input />
      </Editable>
      <Editable
        isReadOnly
        defaultValue='Read only, still selectable'
        aria-label='Read only title'
      >
        <Editable.Preview style={{ fontSize: '1rem' }} />
        <Editable.Input />
      </Editable>
    </div>
  ),
};

/** The pencil lives where the caller puts it: `activationMode='none'` and an explicit Edit control. */
export const ProgrammaticOnly: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Editable
        activationMode='none'
        defaultValue='Renamed from the toolbar'
        aria-label='Renamable title'
      >
        <Editable.Preview style={{ fontSize: '1rem', fontWeight: 600 }} />
        <Editable.Input style={{ fontSize: '1rem', fontWeight: 600 }} />
      </Editable>
      <Editable.Edit style={{ fontFamily: 'var(--rdk-font-family-label-sm)' }}>Rename</Editable.Edit>
    </div>
  ),
};
