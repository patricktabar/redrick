import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CANVAS_NODE_PORTS, CanvasNode } from '../src/components/canvas-node/canvas-node.tsx';

const ports = (container: HTMLElement) =>
  [...container.querySelectorAll('.rdk-canvas-node__port')].map((node) => node.getAttribute('data-port'));

describe('CanvasNode', () => {
  it('renders the anatomy the consumer needs', () => {
    render(
      <CanvasNode.Root
        kicker='Preventivo'
        title='Offerta 128'
        meta='3 allegati · 12.400 €'
        status='In review'
        footer='2 documenti'
      >
        <span>corpo</span>
      </CanvasNode.Root>,
    );
    expect(screen.getByText('Preventivo')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Offerta 128' })).toBeVisible();
    expect(screen.getByText('3 allegati · 12.400 €')).toBeVisible();
    expect(screen.getByText('In review')).toBeVisible();
    expect(screen.getByText('2 documenti')).toBeVisible();
    expect(screen.getByText('corpo')).toBeVisible();
  });

  it('carries the tone on the root, and selected wins over the passed tone', () => {
    const { container, rerender } = render(<CanvasNode.Root tone='money' title='Fattura' />);
    expect(container.firstElementChild).toHaveAttribute('data-tone', 'money');
    rerender(<CanvasNode.Root tone='money' title='Fattura' selected />);
    expect(container.firstElementChild).toHaveAttribute('data-tone', 'selected');
  });

  /* The ports contract is the family's public wire format: ids are what a consumer hands to its engine. */
  it('defaults to horizontal ports: left and right only', () => {
    const { container } = render(<CanvasNode.Root title='Step' />);
    expect(ports(container)).toEqual(['left', 'right']);
    expect(container.firstElementChild).toHaveAttribute('data-position', 'horizontal');
  });

  it('renders top and bottom for a vertical flow', () => {
    const { container } = render(<CanvasNode.Root title='Step' position='vertical' />);
    expect(ports(container)).toEqual(['top', 'bottom']);
  });

  it('exposes every side when the flow branches in from the side', () => {
    const { container } = render(<CanvasNode.Root title='Step' position='all' />);
    expect(ports(container)).toEqual(['top', 'right', 'bottom', 'left']);
  });

  it('publishes the port contract as data, with stable ids and sides', () => {
    expect(CANVAS_NODE_PORTS.vertical).toEqual([
      { id: 'top', side: 'top' },
      { id: 'bottom', side: 'bottom' },
    ]);
    expect(CANVAS_NODE_PORTS.all.map((port) => port.id)).toEqual(['top', 'right', 'bottom', 'left']);
  });

  it('lets the consumer drop its own engine handle into each anchor', () => {
    const { container } = render(
      <CanvasNode.Root
        title='Step'
        position='vertical'
        renderPort={(port) => <span data-testid={`handle-${port.id}`} />}
      />,
    );
    expect(screen.getByTestId('handle-top')).toBeInTheDocument();
    expect(screen.getByTestId('handle-bottom')).toBeInTheDocument();
    expect(container.querySelector('[data-port="top"] > [data-testid="handle-top"]')).not.toBeNull();
  });

  it('announces the pending state instead of hiding it', () => {
    const { container } = render(
      <CanvasNode.Root tone='pending' title='Cantiere' aria-disabled='true' />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-tone', 'pending');
    expect(root).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('heading', { name: 'Cantiere' })).toBeVisible();
  });
});
