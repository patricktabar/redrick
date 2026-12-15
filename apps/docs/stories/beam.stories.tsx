import { CanvasNode } from '@patricktabar/redrick-react/canvas-node';
import { Beam } from '@patricktabar/redrick-react-charts';
import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode, CSSProperties } from 'react';
import { controls } from './controls.ts';

/**
 * The stage is the diagram's coordinate space: the nodes are placed in it and the beams fill it, so the
 * numbers in a path are the numbers the eye measures. In an editor the engine owns this layer.
 */
function Stage({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  return <div style={{ position: 'relative', inlineSize: width, blockSize: height }}>{children}</div>;
}

/** A node is 220 × 104 here so the ports below are arithmetic, not a measurement. */
const NODE_HEIGHT = 104;

const node = (top: number, left: number): CSSProperties => ({
  position: 'absolute',
  insetBlockStart: top,
  insetInlineStart: left,
  blockSize: NODE_HEIGHT,
});

const meta = {
  title: 'Charts/Beam',
  component: Beam,
  parameters: { layout: 'centered' },
  args: {
    d: 'M220 52 C 320 52, 320 182, 420 182',
    width: 2,
  },
  argTypes: controls({
    d: { type: 'string' },
    width: { type: 'number', min: 1, max: 6 },
    duration: { type: 'number', min: 0.6, max: 6, step: 0.2 },
    color: { control: 'color', type: 'string' },
  }),
} satisfies Meta<typeof Beam>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two nodes, one curved edge: the light is the only thing that moves, and it never leaves the line. */
export const Diagram: Story = {
  render: (args) => (
    <Stage
      width={660}
      height={280}
    >
      <Beam {...args} />
      <CanvasNode.Root
        kicker='Ingest'
        title='Contract'
        meta='12 pages'
        style={node(0, 0)}
      />
      <CanvasNode.Root
        kicker='Extract'
        title='Clauses'
        meta='38 found'
        style={node(130, 420)}
      />
    </Stage>
  ),
};

/** An orthogonal edge is the same primitive: the path is an elbow and the light follows the corners. */
export const Orthogonal: Story = {
  args: { d: 'M110 104 V148 Q110 155 117 155 H423 Q430 155 430 162 V200' },
  render: (args) => (
    <Stage
      width={600}
      height={330}
    >
      <Beam {...args} />
      <CanvasNode.Root
        kicker='Source'
        title='Upload'
        meta='today'
        style={node(0, 0)}
      />
      <CanvasNode.Root
        kicker='Queue'
        title='Review'
        meta='3 waiting'
        tone='pending'
        style={node(200, 320)}
      />
    </Stage>
  ),
};

/** Colour and speed are the consumer's: `color` paints the light, `duration` sets one pass. */
export const ColourAndSpeed: Story = {
  args: { d: 'M220 67 L 380 67', color: 'var(--rdk-chart-3)', duration: 2.4 },
  render: (args) => (
    <Stage
      width={600}
      height={140}
    >
      <Beam {...args} />
      <CanvasNode.Root
        kicker='Before'
        title='Draft'
        meta='1 edge'
        style={node(15, 0)}
      />
      <CanvasNode.Root
        kicker='After'
        title='Signed'
        meta='sent'
        tone='done'
        style={node(15, 380)}
      />
    </Stage>
  ),
};
