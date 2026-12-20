import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './artifact.css';

// `title` on an HTML element is a tooltip string; here it is the panel's heading, so it is replaced.
export interface ArtifactProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** What the model made. It names the region, so it is required. */
  title: ReactNode;
  /** A line under the title: `TypeScript · 12 lines`, `Updated 1 minute ago`, `Writing…`. */
  description?: ReactNode;
  /** Icon actions in the header: copy, download, close. */
  actions?: ReactNode;
  /** The work itself: a code block, a document, a preview. */
  children: ReactNode;
  /** The panel fills its parent's height. Without one it grows with its content. */
  fill?: boolean;
}

/**
 * The panel that holds what the model made, apart from the conversation about it.
 *
 * It is a `region` named by its own title, because an artifact that appears beside the chat is an area of
 * the page with a name — not another paragraph. The header keeps its size and the content takes what is
 * left and scrolls, which is the only way a code file of 400 lines stays inside a column.
 */
export function Artifact({ title, description, actions, children, fill, className, ...props }: ArtifactProps) {
  const titleId = useId();
  return (
    <section
      data-rdk-part={markedName('rdk-artifact')}
      className={cx('rdk-artifact', className)}
      data-fill={fill ? '' : undefined}
      role='region'
      aria-labelledby={titleId}
      {...props}
    >
      <header {...part('rdk-artifact__header')}>
        <div {...part('rdk-artifact__heading')}>
          <h3
            {...part('rdk-artifact__title')}
            id={titleId}
          >
            {title}
          </h3>
          {description ? <p {...part('rdk-artifact__description')}>{description}</p> : null}
        </div>
        {actions ? <div {...part('rdk-artifact__actions')}>{actions}</div> : null}
      </header>
      <div {...part('rdk-artifact__content')}>{children}</div>
    </section>
  );
}
