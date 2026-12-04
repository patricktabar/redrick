import { Trace } from '@patricktabar/redrick-react/trace';
import { CodeBlock } from '@patricktabar/redrick-react/code-block';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Trace',
  component: Trace,
  parameters: { layout: 'centered' },
  args: { children: null },
} satisfies Meta<typeof Trace>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A finished research turn: three steps, one of them failed. */
export const Steps: Story = {
  render: () => (
    <div style={{ inlineSize: 460 }}>
      <Trace summary='Researched in 3 steps, 1 failed'>
        <Trace.Item
          title='Read the build log for dpl_8Kx2'
          status='done'
          meta='42 lines'
          defaultOpen
        >
          <CodeBlock language='bash' code={'install    41s\ncompile    38s\nimages   3m 52s'} />
        </Trace.Item>
        <Trace.Item
          title='Failed to search the web for image cache keys'
          status='error'
        >
          <CodeBlock language='bash' code={'Error: 429 Too Many Requests\nThe search API allows 10 requests a minute.'} />
        </Trace.Item>
        <Trace.Item title='Searched the code for cacheKey' status='done' meta='2 files' />
      </Trace>
    </div>
  ),
};

/** A plan: what the agent intends, counted. */
export const Plan: Story = {
  render: () => (
    <div style={{ inlineSize: 460 }}>
      <Trace variant='plan' summary='2 of 4 done'>
        <Trace.Item title='Read the failing test' status='done' />
        <Trace.Item title='Reproduce locally' status='done' />
        <Trace.Item title='Patch the retry branch' status='running' />
        <Trace.Item title='Run the suite again' status='pending' />
      </Trace>
    </div>
  ),
};

/** Reasoning: the model's own thinking, one quiet line that folds when the answer starts. */
export const Reasoning: Story = {
  render: () => (
    <div style={{ inlineSize: 460 }}>
      <Trace variant='reasoning'>
        <Trace.Item title='Thought for 4 seconds' status='done'>
          The retention difference is the only thing that matters here: Business keeps 400 days, Starter 7.
          I should answer the question asked and not restate the whole pricing table.
        </Trace.Item>
      </Trace>
    </div>
  ),
};
