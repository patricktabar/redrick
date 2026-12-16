import Link from '@docusaurus/Link';
import styles from './Gallery.module.css';
import { registry } from '@patricktabar/redrick-react/registry';
import categories from '../data/categories.json';
import thumbIds from '../data/thumbs.json';
import documented from '../data/documented.json';

/**
 * The gallery, generated from the registry and grouped the way Storybook groups it.
 *
 * The first version grouped by the registry's internal tiers (A/B/C/D) — an inventory concept that means
 * nothing to a reader, and which rendered a section literally labelled "D". The sections now come from the
 * story files, because the title there is the truth the team already reads: a family that moves between
 * sections should not be one place here and another there.
 *
 * Thumbnails are captured from the workshop by `pnpm site:thumbs` — the same rendering a reader would see,
 * not a redrawing. When a capture is missing the card falls back to its parts line, so the page still builds
 * on a fresh clone.
 */

/** The workshop's reading order, not an alphabet. */
const ORDER = [
  'Actions',
  'Forms',
  'Pickers',
  'Collections',
  'Overlays',
  'Feedback & status',
  'Navigation',
  'Layout',
  'Content',
  'Media',
  'Data & AI',
  'Foundations',
  'Charts',
  'Tools',
];

const sectionOf = categories as Record<string, string>;
const documentedIds = new Set(documented as string[]);
const hasThumb = new Set(thumbIds as string[]);

export default function Components() {
  const groups = new Map<string, typeof registry>();
  for (const family of registry) {
    const section = sectionOf[family.id] ?? 'Unstoried';
    groups.set(section, [...(groups.get(section) ?? []), family]);
  }

  const sections = [...groups.keys()].sort((a, b) => {
    const ai = ORDER.indexOf(a);
    const bi = ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  return (
    <div className={styles.main}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            generated · {registry.length} families · {sections.length} sections
          </p>
          <h1 className={styles.h1}>Components</h1>
          <p className={styles.lede}>
            The sections are the sections you already know from the workshop — Actions, Forms, Pickers,
            Collections and the rest. Each card is a rendering of the family's playground story, and each one
            opens into its page: parts, usage, and the rules it keeps.
          </p>
          <div className={styles.meta}>
            <span>
              <b>{registry.length}</b> families
            </span>
            <span>
              <b>{registry.reduce((n, f) => n + f.parts.length, 0)}</b> parts
            </span>
            <span>
              <b>{registry.filter((f) => f.status === 'tested').length}</b> tested
            </span>
          </div>
        </header>

        {sections.map((section) => (
          <section key={section} className={styles.section}>
            <h2 className={styles.h2}>
              {section}
              <span className={styles.count}>{groups.get(section)!.length}</span>
            </h2>
            <div className={styles.grid}>
              {[...groups.get(section)!]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((family) => {
                  const Tag = documentedIds.has(family.id) ? Link : 'div';
                  return (
                  <Tag
                    key={family.id}
                    className={styles.card}
                    {...(documentedIds.has(family.id) ? { to: `/docs/components/${family.id}` } : {})}
                  >
                    {hasThumb.has(family.id) ? (
                      <span className={styles.thumb}>
                        <img src={`/redrick/thumbs/${family.id}.png`} alt='' loading='lazy' />
                      </span>
                    ) : (
                      // No capture, no empty plate: the card says what the family is made of and nothing more.
                      <span className={`${styles.thumb} ${styles.thumbEmpty}`}>
                        <span className={styles.monogram}>{family.name.slice(0, 2)}</span>
                      </span>
                    )}
                    <span className={styles.cardBody}>
                      <span className={styles.cardTitle}>{family.name}</span>
                      <span className={styles.parts}>
                        {family.parts.slice(0, 3).join(' · ')}
                        {family.parts.length > 3 ? ` · +${family.parts.length - 3}` : ''}
                      </span>
                    </span>
                  </Tag>
                  );
                })}
            </div>
          </section>
        ))}
    </div>
  );
}
