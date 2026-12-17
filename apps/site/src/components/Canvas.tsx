import useBaseUrl from '@docusaurus/useBaseUrl';
import { useMemo } from 'react';

import stories from '../data/stories.json';

type Family = { title: string; docs: string | null; stories: { name: string; id: string }[] };

/**
 * The live component, embedded from the hosted workshop.
 *
 * Option A of the fork: the site does not re-render the component, it frames the story the workshop already builds.
 * The alternative was adding the package to the docs bundle (~90 kB gz for the charts) so the site could be a second
 * place where a component renders differently — and every docs page with a canvas would then be a client boundary.
 *
 * The id comes from `stories.json`, which `prepare.mjs` reads out of the workshop's own `index.json`. A story that was
 * renamed shows a missing frame and says which name it could not find — instead of rendering nothing and looking fine.
 */
export function Canvas({ name, family }: { name: string; family: string }) {
  const record = (stories as Record<string, Family>)[family];
  const story = useMemo(
    () => record?.stories.find((entry) => entry.name === name || entry.id.endsWith(`--${slug(name)}`)),
    [record, name],
  );
  const base = useBaseUrl('/storybook/');

  if (!record || !story) {
    return (
      <p className='canvas-missing'>
        No canvas <code>{name}</code> in <code>{family}</code>.{' '}
        {record ? `That page has: ${record.stories.map((entry) => entry.name).join(', ')}.` : 'No Storybook build is deployed.'}
      </p>
    );
  }

  const src = `${base}iframe.html?id=${story.id}&viewMode=story`;

  return (
    <figure className='canvas'>
      <iframe
        src={src}
        title={`${record.title} — ${story.name}`}
        loading='lazy'
        className='canvas__frame'
        // 420 is the height of the tallest story frame at this width; less and the chart's own title is clipped,
        // which reads as a broken component rather than a small window.
        style={{ height: 'var(--canvas-height, 420px)' }}
      />
      <figcaption className='canvas__bar'>
        <a href={`${base}?path=/story/${story.id}`} target='_blank' rel='noreferrer'>
          Open “{story.name}” in Storybook
        </a>
      </figcaption>
    </figure>
  );
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
