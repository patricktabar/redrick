import { Fragment, type ComponentType } from 'react';
import { ArgTypes, Canvas, Controls, Markdown, Source, Stories } from '@storybook/addon-docs/blocks';
import { InstallCard } from '../../site/src/components/InstallCard';

/**
 * Renders a documentation page written once, in `content/docs`.
 *
 * The page is plain Markdown with two extensions: `<!-- story: Name -->` marks where a live example belongs,
 * and `<!-- install: id -->` where the install card belongs. Storybook re-inflates the first into real
 * canvases; the site renders the same file as prose and links to the canvas instead. One file, two
 * renderings — which is the only arrangement in which the site and the workshop cannot disagree.
 */
type Stories = Record<string, ComponentType>;

const MARKER = /<!-- (canvas|controls|argtypes|source|stories|install): ([A-Za-z0-9_]+) -->/g;

const BLOCKS = { canvas: Canvas, controls: Controls, argtypes: ArgTypes, source: Source, stories: Stories } as const;

/**
 * The YAML front matter belongs to the site — its sidebar and `<title>` read it — and the docs site parses it
 * away. Storybook's `<Markdown>` has no such notion: it printed `--- title: Link ---` as the first paragraph of
 * every page. Strip it here, where the prose enters the workshop.
 */
const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/;

/**
 * The site resolves `@site/static/...` image paths to the baseUrl-prefixed URL; Storybook's `<Markdown>` takes
 * the string literally. The brand page's images use the alias so one file works in both, and here the alias is
 * replaced by the **relative** root of Storybook's static dirs.
 *
 * Relative, not `/`: the build is served under `/redrick/storybook/` on Pages, so a root-absolute `/brand/...`
 * resolved against the domain root and 404'd — every image on the Brand page was broken once deployed, while the
 * local build at `/` looked fine. `./brand/...` resolves beside `iframe.html` in both.
 *
 * The MCP page's `<img src="/redrick/img/...">` is the same story one level up (the site's baseUrl), so an
 * image's `src="/redrick/` is made relative too; `apps/site/static/img` is mounted at `/img` for it.
 */
const SITE_STATIC = /@site\/static\//g;
const SITE_BASE = /(src=")\/redrick\//g;

export function DocPage({ source, stories }: { source: string; stories: Stories }) {
  const body = source
    .replace(FRONT_MATTER, '')
    .replace(SITE_STATIC, './')
    .replace(SITE_BASE, '$1./');
  const parts: Array<{ text: string } | { block: string; story: string }> = [];
  let last = 0;

  for (const match of body.matchAll(MARKER)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: body.slice(last, index) });
    parts.push({ block: match[1] ?? 'canvas', story: match[2] ?? '' });
    last = index + match[0].length;
  }
  if (last < body.length) parts.push({ text: body.slice(last) });

  return (
    <>
      {parts.map((part, i) => {
        if ('text' in part) {
          const trimmed = part.text.trim();
          return trimmed ? <Markdown key={i}>{trimmed}</Markdown> : null;
        }
        if (part.block === 'install') {
          return <InstallCard key={i} snippet={part.story} />;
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
