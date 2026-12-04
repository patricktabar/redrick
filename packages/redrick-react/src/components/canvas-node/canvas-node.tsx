import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { IconAlert, IconCheck } from '../../lib/icons.tsx';
import './canvas-node.css';

export type CanvasNodeStatus = 'idle' | 'running' | 'done' | 'error';

export interface CanvasNodeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The step's name. It is the node's heading and, in a flow editor, what the reader scans for. */
  title: ReactNode;
  /** The line under it: a model, a tool, a count. */
  description?: ReactNode;
  status?: CanvasNodeStatus;
  /** Selected by the board. React Flow tells you; this only draws it. */
  selected?: boolean;
  /** The incoming handle. Pass React Flow's own `<Handle type="target" …>`; the position is ours. */
  input?: ReactNode;
  /** The outgoing handle. */
  output?: ReactNode;
  /** A row at the bottom: timings, counts, badges. */
  footer?: ReactNode;
  children?: ReactNode;
}

const STATUS_LABEL: Record<CanvasNodeStatus, string> = {
  idle: 'Idle',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
};

/**
 * One step of a flow, as a card: a heading, a line of context, a body slot, and the anchors where the wires
 * attach.
 *
 * It is not a board. Panning, zooming, edge routing and drag belong to the flow engine — React Flow is the
 * documented one — and this's job is that a node in that engine still looks like Redrick. The handles are
 * slots rather than imports, so the same card works in a static diagram and inside a live editor.
 */
export function CanvasNode({
  title,
  description,
  status = 'idle',
  selected = false,
  input,
  output,
  footer,
  children,
  className,
  ...props
}: CanvasNodeProps) {
  return (
    <div
      className={cx('rdk-canvas-node', className)}
      data-status={status}
      data-selected={selected ? '' : undefined}
      {...props}
    >
      {input ? <span className='rdk-canvas-node__handle rdk-canvas-node__handle--in'>{input}</span> : null}
      <header className='rdk-canvas-node__header'>
        <div className='rdk-canvas-node__heading'>
          <h4 className='rdk-canvas-node__title'>{title}</h4>
          {description ? <p className='rdk-canvas-node__description'>{description}</p> : null}
        </div>
        {/* Status is a glyph and a word: a dot alone is invisible to a screen reader and to a colour-blind reader. */}
        <span className='rdk-canvas-node__status' data-status={status}>
          {status === 'done' ? <IconCheck size='sm' /> : status === 'error' ? <IconAlert size='sm' /> : status === 'running' ? <span className='rdk-canvas-node__pulse' /> : null}
          <span className='rdk-canvas-node__sr'>{STATUS_LABEL[status]}</span>
        </span>
      </header>
      {children ? <div className='rdk-canvas-node__body'>{children}</div> : null}
      {footer ? <footer className='rdk-canvas-node__footer'>{footer}</footer> : null}
      {output ? <span className='rdk-canvas-node__handle rdk-canvas-node__handle--out'>{output}</span> : null}
    </div>
  );
}
