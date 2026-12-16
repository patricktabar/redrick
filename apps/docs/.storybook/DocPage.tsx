import { Fragment, type ComponentType } from 'react';
import { ArgTypes, Canvas, Controls, Markdown, Source, Stories } from '@storybook/addon-docs/blocks';

/**
 * Renders a documentation page written once, in `content/docs`.
 *
 * The page is plain Markdown with one extension: `<!-- story: Name -->` marks where a live example belongs.
 * Storybook re-inflates those markers into real canvases; the site renders the same file as prose and links
 * to the canvas instead. One file, two renderings — which is the only arrangement in which the site and the
 * workshop cannot disagree.
 */
type Stories = Record<string, ComponentType>;

const MARKER = /<!-- (canvas|controls|argtypes|source|stories): ([A-Za-z0-9_]+) -->/g;

const BLOCKS = { canvas: Canvas, controls: Controls, argtypes: ArgTypes, source: Source, stories: Stories } as const;

export function DocPage({ source, stories }: { source: string; stories: Stories }) {
  const parts: Array<{ text: string } | { block: string; story: string }> = [];
  let last = 0;

  for (const match of source.matchAll(MARKER)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: source.slice(last, index) });
    parts.push({ block: match[1] ?? 'canvas', story: match[2] ?? '' });
    last = index + match[0].length;
  }
  if (last < source.length) parts.push({ text: source.slice(last) });

  return (
    <>
      {parts.map((part, i) => {
        if ('text' in part) {
          const trimmed = part.text.trim();
          return trimmed ? <Markdown key={i}>{trimmed}</Markdown> : null;
        }
        const Story = stories[part.story];
        const Block = BLOCKS[part.block as keyof typeof BLOCKS] ?? Canvas;
        return Story ? (
          <Fragment key={i}>
            <Block of={Story as never} />
          </Fragment>
        ) : null;
      })}
    </>
  );
}
