import { useState } from 'react';
import { json } from '@codemirror/lang-json';
import { CodeEditor } from '@patricktabar/redrick-react/code-editor';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/CodeEditor',
  component: CodeEditor,
  parameters: { layout: 'centered' },
  args: { label: 'Configuration', height: 240 },
} satisfies Meta<typeof CodeEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

const START = `{
  "name": "redrick",
  "private": false,
  "engines": { "node": ">=24" },
  "keywords": ["design-system", "react"]
}`;

/** Controlled: the app owns the text, the editor reports every change. */
function Controlled() {
  const [value, setValue] = useState(START);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', inlineSize: 460 }}>
      <CodeEditor label='Configuration' language={json()} value={value} onChange={setValue} height={240} />
      <span style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 11, color: 'var(--rdk-color-fg-subtle)' }}>
        {value.length} characters
      </span>
    </div>
  );
}

export const Playground: Story = { render: () => <Controlled /> };

/** Read-only: a view of what was written, still selectable and searchable. */
export const ReadOnly: Story = {
  render: (args) => (
    <div style={{ inlineSize: 460 }}>
      <CodeEditor {...args} language={json()} value={START} readOnly />
    </div>
  ),
};

/** Wrapping on, gutters off: prose-ish config where the line is the paragraph. */
export const Wrapped: Story = {
  render: (args) => (
    <div style={{ inlineSize: 380 }}>
      <CodeEditor {...args} language={json()} wrap lineNumbers={false} defaultValue={START} />
    </div>
  ),
};
