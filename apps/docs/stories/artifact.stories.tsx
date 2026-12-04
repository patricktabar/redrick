import { Artifact } from '@patricktabar/redrick-react/artifact';
import { CodeBlock } from '@patricktabar/redrick-react/code-block';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { IconCopy, IconX } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Artifact',
  component: Artifact,
  parameters: { layout: 'centered' },
  args: {
    title: 'Dijkstra',
    description: 'Python · 18 lines',
    children: null,
  },
} satisfies Meta<typeof Artifact>;
export default meta;
type Story = StoryObj<typeof meta>;

const CODE = `import heapq

def dijkstra(graph, start):
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    heap = [(0, start)]
    while heap:
        distance, node = heapq.heappop(heap)
        for neighbour, weight in graph[node].items():
            candidate = distance + weight
            if candidate < distances[neighbour]:
                distances[neighbour] = candidate
                heapq.heappush(heap, (candidate, neighbour))
    return distances`;

export const Playground: Story = {
  render: (args) => (
    <div style={{ inlineSize: 460, blockSize: 340 }}>
      <Artifact
        {...args}
        fill
        actions={
          <>
            <ActionButton size='sm' label='Copy the code' icon={<IconCopy />} />
            <ActionButton size='sm' label='Close' icon={<IconX />} />
          </>
        }
      >
        <CodeBlock language='python' code={CODE} showLineNumbers />
      </Artifact>
    </div>
  ),
};

/** A document, not code: the content sets its own measure and spacing. */
export const Document: Story = {
  render: (args) => (
    <div style={{ inlineSize: 460 }}>
      <Artifact {...args} title='Launch plan' description='Document · 2 sections'>
        <div style={{ padding: 'var(--rdk-space-300)', display: 'grid', gap: 'var(--rdk-space-200)' }}>
          <h4 style={{ margin: 0 }}>Before launch</h4>
          <ul style={{ margin: 0, paddingInlineStart: 'var(--rdk-space-400)' }}>
            <li>Freeze the pricing page on Thursday.</li>
            <li>Record the two-minute walkthrough.</li>
          </ul>
          <h4 style={{ margin: 0 }}>Launch day</h4>
          <ul style={{ margin: 0, paddingInlineStart: 'var(--rdk-space-400)' }}>
            <li>Send the first wave at 9:00.</li>
          </ul>
        </div>
      </Artifact>
    </div>
  ),
};
