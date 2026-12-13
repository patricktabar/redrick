import { CanvasNode, CANVAS_NODE_POSITIONS, CANVAS_NODE_TONES } from '@patricktabar/redrick-react/canvas-node';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/CanvasNode',
  component: CanvasNode.Root,
  parameters: { layout: 'centered' },
  args: {
    kicker: 'Preventivo',
    title: 'Offerta 128',
    meta: '3 allegati · 12.400 €',
    status: 'In review',
    tone: 'default',
    position: 'horizontal',
  },
  argTypes: controls({
    tone: CANVAS_NODE_TONES,
    position: CANVAS_NODE_POSITIONS,
    kicker: { type: 'ReactNode' },
    title: { type: 'ReactNode' },
    meta: { type: 'ReactNode' },
    status: { type: 'ReactNode' },
    footer: { type: 'ReactNode' },
    renderPort: { type: '(port: CanvasNodePort) => ReactNode' },
  }),
} satisfies Meta<typeof CanvasNode.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The anatomy a job-cycle card needs: kicker, title, one meta line, a status chip, a footer. */
export const Playground: Story = {
  args: { children: 'Cliente: Rossi Costruzioni. Scadenza 12/01.', footer: '2 documenti collegati' },
};

/** The five tones. `pending` is «non ancora»: present and announced, visibly not actionable. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-500)', alignItems: 'flex-start' }}>
      <CanvasNode.Root
        kicker='Richiesta'
        title='Nuova richiesta'
        meta='aperta oggi'
        status='Bozza'
      />
      <CanvasNode.Root
        kicker='Preventivo'
        title='Offerta 128'
        meta='in review'
        status='In review'
        selected
      />
      <CanvasNode.Root
        kicker='Cantiere'
        title='Via Roma 4'
        meta='consegnato'
        status='Consegnato'
        tone='done'
      />
      <CanvasNode.Root
        kicker='Fattura'
        title='Fattura 44'
        meta='12.400 €'
        status='Da incassare'
        tone='money'
      />
      <CanvasNode.Root
        kicker='Credito'
        title='Incasso'
        meta='non ancora'
        status='Non ancora'
        tone='pending'
        aria-disabled='true'
      />
    </div>
  ),
};

/**
 * The ports contract. Horizontal is the default; a vertical flow takes top and bottom; `all` is for a
 * flow that runs vertically and branches back in from the side.
 */
export const Ports: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-800)', alignItems: 'center' }}>
      <CanvasNode.Root
        title='Horizontal'
        meta='left → right'
        position='horizontal'
      />
      <CanvasNode.Root
        title='Vertical'
        meta='top → bottom'
        position='vertical'
      />
      <CanvasNode.Root
        title='All'
        meta='every side'
        position='all'
      />
    </div>
  ),
};

/** The same card in both schemes: it is token-driven, so the surface follows the theme, never a light assumption. */
export const Schemes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-500)' }}>
      <div
        data-rdk-theme='ember-light'
        style={{ background: 'var(--rdk-color-bg-canvas)', padding: 'var(--rdk-space-400)' }}
      >
        <CanvasNode.Root
          kicker='Cantiere'
          title='Via Roma 4'
          meta='in corso'
          status='Attivo'
          tone='money'
        />
      </div>
      <div
        data-rdk-theme='ember-dark'
        style={{ background: 'var(--rdk-color-bg-canvas)', padding: 'var(--rdk-space-400)' }}
      >
        <CanvasNode.Root
          kicker='Cantiere'
          title='Via Roma 4'
          meta='in corso'
          status='Attivo'
          tone='money'
        />
      </div>
    </div>
  ),
};

/** A vertical flow with a branch: the spine runs top-to-bottom, the branch re-enters from the side. */
export const VerticalFlow: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-600)', justifyItems: 'center' }}>
      <CanvasNode.Root
        kicker='Richiesta'
        title='Richiesta 12'
        meta='oggi'
        status='Aperta'
        position='all'
      />
      <CanvasNode.Root
        kicker='Preventivo'
        title='Offerta 128'
        meta='in review'
        status='In review'
        position='all'
        tone='money'
      />
      <CanvasNode.Root
        kicker='Cantiere'
        title='Via Roma 4'
        meta='non ancora'
        status='Non ancora'
        position='all'
        tone='pending'
        aria-disabled='true'
      />
    </div>
  ),
};

/** A node on a board, with the copy a real board carries. */
function CanvasNodeRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 320 }}>
      <CanvasNode.Root
        kicker={copy.node.kicker}
        title={copy.project.name}
        meta={copy.node.meta}
        status={copy.practice.state}
        selected
      />
    </div>
  );
}

export const RealContent: Story = { render: () => <CanvasNodeRealContent /> };
