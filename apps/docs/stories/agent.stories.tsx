import { Agent } from '@patricktabar/redrick-react/agent';
import { Status } from '@patricktabar/redrick-react/status';
import type { Meta, StoryObj } from '@storybook/react';

const SCHEMA = `{
  "type": "object",
  "properties": {
    "query": { "type": "string" }
  },
  "required": ["query"]
}`;

const meta = {
  title: 'Components/Agent',
  component: Agent,
  parameters: { layout: 'centered' },
  args: {
    name: 'Research Assistant',
    model: 'claude-3-opus',
    description: 'Searches, reads and cites sources.',
    instructions: 'You are a careful research assistant. Search the web, cite every claim, and say when a source is missing.',
  },
} satisfies Meta<typeof Agent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ inlineSize: 520 }}>
      <Agent
        {...args}
        tools={[
          { id: 'search', name: 'Search the web', description: 'Returns ranked results for a query.', schema: SCHEMA },
          { id: 'read', name: 'Read a file', description: 'Reads a file from the project and returns its text.' },
        ]}
        output={{ language: 'ts', schema: 'interface ResearchResult {\n  answer: string;\n  sources: string[];\n  confidence: number;\n}' }}
      />
    </div>
  ),
};

/** A team: three agents that split one job, holds theory and prompt only. */
export const Team: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-250)', inlineSize: 520 }}>
      <Agent name='Researcher' model='claude-sonnet-4.5' description='2 tools' instructions='Find three to five recent sources and summarise what each claims.' />
      <Agent name='Writer' model='gpt-4o' description='0 tools' instructions="Turn the researcher's notes into a short answer. Cite every claim." />
      <Agent name='Reviewer' model='gemini-2.5-pro' description='1 tool' instructions='Check each citation against its source and flag anything the source does not say.' />
    </div>
  ),
};

/** With a live status in the corner. */
export const WithStatus: Story = {
  render: (args) => (
    <div style={{ inlineSize: 520 }}>
      <Agent {...args} trailing={<Status label='Enabled' tone='success' />} />
    </div>
  ),
};
