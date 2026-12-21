import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './canvas-node.css';

/**
 * One step of a flow, as a card.
 *
 * The boundary is the family's oldest decision and it has not moved: the engine (React Flow is the
 * documented one) owns drag, connect, selection and edge routing; this owns the surface, the ports'
 * geometry and the anatomy inside. That is why the ports are a contract rather than an import — the
 * card renders an anchor per side and calls `renderPort`, and the consumer drops its own `<Handle>`
 * inside. Nothing here imports `@xyflow/react`, so the card works in a static diagram too.
 */

export const CANVAS_NODE_TONES = ['default', 'selected', 'done', 'money', 'pending'] as const;
export type CanvasNodeTone = (typeof CANVAS_NODE_TONES)[number];

/** Which sides carry ports. `all` is for a flow that runs vertically and branches in from the side. */
export const CANVAS_NODE_POSITIONS = ['horizontal', 'vertical', 'all'] as const;
export type CanvasNodePosition = (typeof CANVAS_NODE_POSITIONS)[number];

export type CanvasNodeSide = 'top' | 'right' | 'bottom' | 'left';

export interface CanvasNodePort {
  /** The stable id a consumer passes to its engine's Handle: `<Handle id={port.id} … />`. */
  id: CanvasNodeSide;
  /** Where the anchor sits. For React Flow this is also the `Position` to use. */
  side: CanvasNodeSide;
}

/**
 * The ports contract, as data. The ids are the wire format: they are documented, stable, and the
 * same string a consumer hands to its engine, so connect rules and edge geometry stay deterministic.
 */
export const CANVAS_NODE_PORTS: Record<CanvasNodePosition, readonly CanvasNodePort[]> = {
  horizontal: [
    { id: 'left', side: 'left' },
    { id: 'right', side: 'right' },
  ],
  vertical: [
    { id: 'top', side: 'top' },
    { id: 'bottom', side: 'bottom' },
  ],
  all: [
    { id: 'top', side: 'top' },
    { id: 'right', side: 'right' },
    { id: 'bottom', side: 'bottom' },
    { id: 'left', side: 'left' },
  ],
};

export interface CanvasNodeRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The card's state, as the work sees it — not as it looks. */
  tone?: CanvasNodeTone;
  /** Which sides carry ports. Default `horizontal`. */
  position?: CanvasNodePosition;
  /** Selected by the board. React Flow tells you; this only draws it. */
  selected?: boolean;
  /**
   * Render the engine's handle for one port. The card owns where it goes and what id it has; the
   * engine owns the object. `undefined` renders the anchor alone, which is right for a static diagram.
   */
  renderPort?: (port: CanvasNodePort) => ReactNode;
  /** The stage type: a small tracked uppercase label above the title. */
  kicker?: ReactNode;
  /** The step's name. It is the node's heading and, in a flow editor, what the reader scans for. */
  title?: ReactNode;
  /** The line under it: a model, a tool, a count. */
  meta?: ReactNode;
  /** The status chip. Tone-mapped; pass a menu trigger as children to make it the next action. */
  status?: ReactNode;
  /** A row at the bottom: cited documents, links, counts. */
  footer?: ReactNode;
  children?: ReactNode;
}

const Root = forwardRef<HTMLDivElement, CanvasNodeRootProps>(function CanvasNodeRoot(
  {
    tone = 'default',
    position = 'horizontal',
    selected = false,
    renderPort,
    kicker,
    title,
    meta,
    status,
    footer,
    children,
    className,
    ...props
  },
  ref,
) {
  const resolvedTone = selected ? 'selected' : tone;
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node')}
      data-rdk-focus='control'
      className={cx('rdk-canvas-node', className)}
      data-tone={resolvedTone}
      data-position={position}
      {...props}
    >
      {CANVAS_NODE_PORTS[position].map((port) => (
        <span
          key={port.id}
          {...part('rdk-canvas-node__port')}
          data-port={port.id}
          data-side={port.side}
        >
          {renderPort?.(port)}
        </span>
      ))}
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      {title ? <Title>{title}</Title> : null}
      {meta ? <Meta>{meta}</Meta> : null}
      {status ? <Status>{status}</Status> : null}
      {children ? <div {...part('rdk-canvas-node__body')}>{children}</div> : null}
      {footer ? <Footer>{footer}</Footer> : null}
    </div>
  );
});

/** The stage type: the small tracked uppercase line that says what kind of step this is. */
const Kicker = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function CanvasNodeKicker(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node__kicker')}
      className={cx('rdk-canvas-node__kicker', className)}
      {...props}
    />
  );
});

const Title = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(function CanvasNodeTitle(
  { className, ...props },
  ref,
) {
  return (
    <h4
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node__title')}
      className={cx('rdk-canvas-node__title', className)}
      {...props}
    />
  );
});

const Meta = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function CanvasNodeMeta(
  { className, ...props },
  ref,
) {
  return (
    <p
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node__meta')}
      className={cx('rdk-canvas-node__meta', className)}
      {...props}
    />
  );
});

/**
 * The status chip. It is a plain element on purpose: when it becomes the next-action menu the
 * consumer renders a React Aria menu trigger as its child, so the keyboard and screen-reader
 * behaviour belong to that control, not to a card pretending to be one.
 */
const Status = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function CanvasNodeStatus(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node__status')}
      className={cx('rdk-canvas-node__status', className)}
      {...props}
    />
  );
});

const Footer = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function CanvasNodeFooter(
  { className, ...props },
  ref,
) {
  return (
    <footer
      ref={ref}
      data-rdk-part={markedName('rdk-canvas-node__footer')}
      className={cx('rdk-canvas-node__footer', className)}
      {...props}
    />
  );
});

export const CanvasNode = { Root, Kicker, Title, Meta, Status, Footer };
export type { CanvasNodeRootProps as CanvasNodeProps };
