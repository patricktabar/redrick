import Link from '@docusaurus/Link';
import styles from './Gallery.module.css';
import { registry } from '@patricktabar/redrick-react/registry';
import categories from '../data/categories.json';
import cardIds from '../data/cards.json';
import documented from '../data/documented.json';
import familyIndex from '../data/families.json';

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

interface Family {
  id: string;
  name: string;
  section: string;
  /** From the React registry, when the family ships from it. The charts ship from another package. */
  parts: string[];
  tested: boolean;
  /** Documented only in the unreleased docs: its page lives at `/docs/next/...`, not in the last release. */
  nextOnly?: boolean;
}

const documentedIds = new Set(documented as string[]);
const hasCard = new Set(cardIds as string[]);
const sectionOf = categories as Record<string, string>;

/**
 * One entry per documented family: the story files name them, `categories.json` groups them, and the registry fills
 * in parts and test status where it has the family.
 *
 * The registry is not the list because it is not the only package: `redrick-react-charts` has its own exports and no
 * registry export, so a gallery built from the registry had no charts in it — a section with nothing under it.
 */
const byId = new Map(registry.map((family) => [family.id, family]));
const allFamilies: Family[] = (
  familyIndex as { id: string; name: string; section: string; nextOnly?: boolean }[]
).map((entry) => {
  const known = byId.get(entry.id);
  return {
    id: entry.id,
    name: known?.name ?? entry.name,
    section: sectionOf[entry.id] ?? entry.section,
    parts: known?.parts ?? [],
    tested: known?.status === 'tested',
    nextOnly: entry.nextOnly ?? false,
  };
});

/**
 * The catalogue's own family count — the React registry, the number Storybook's home prints and the inventory
 * carries. The gallery also shows the charts and the data-table, which ship from other packages: counting the
 * cards said 124 where the registry says 106, and Storybook's home said 106.
 */
const CATALOGUE_FAMILIES = registry.length;

/**
 * One section, or all of them.
 *
 * `section` exists because "Components" is a menu item, so a reader reasonably expects the sections inside it to be
 * menu items too — and a menu item has to land on a page. Rather than a second gallery written by hand, the same
 * component takes a section name: `/docs/charts` is this page with one group in it, and a family that changes section
 * moves in both views at once.
 */
export default function Components({ section }: { section?: string } = {}) {
  const only = Boolean(section);
  const groups = new Map<string, Family[]>();
  for (const family of allFamilies) {
    const section = family.section ?? 'Unstoried';
    groups.set(section, [...(groups.get(section) ?? []), family]);
  }

  const sections = [...groups.keys()]
    .filter((name) => !section || name === section)
    .sort((a, b) => {
      const ai = ORDER.indexOf(a);
      const bi = ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

  const families = sections.flatMap((name) => groups.get(name)!);
  const parts = families.reduce((n, family) => n + family.parts.length, 0);
  /** All sections: the catalogue count, not the cards (charts and the data-table are cards from other packages). */
  const familyCount = only ? families.length : CATALOGUE_FAMILIES;

  return (
    <div className={styles.main}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            {section
              ? `generated · ${familyCount} ${familyCount === 1 ? 'family' : 'families'}`
              : `generated · ${familyCount} families · ${sections.length} sections`}
          </p>
          <h1 className={styles.h1}>{section ?? 'Components'}</h1>
          <p className={styles.lede}>
            {section === 'Charts'
              ? 'Four shapes and the parts they are built from — line, bar, area and scatter, on top of Recharts, with the palette, the axes, the tooltip and the table fallback already decided. Each card opens into its page.'
              : section
                ? 'The families in this section, in the order the workshop reads them. Each card opens into its page: parts, usage, and the rules it keeps.'
                : "The sections are the sections you already know from the workshop — Actions, Forms, Pickers, Collections and the rest. Each card is a rendering of the family's playground story, and each one opens into its page: parts, usage, and the rules it keeps."}
          </p>
          <div className={styles.meta}>
            <span>
              <b>{familyCount}</b> {familyCount === 1 ? 'family' : 'families'}
            </span>
            {/* Parts and test status come from the React registry. The charts ship from another package, so for them
                the honest line is the family count — "0 parts" would read as a fact about the charts. */}
            {parts > 0 && (
              <span>
                <b>{parts}</b> parts
              </span>
            )}
            {families.some((f) => f.tested) && (
              <span>
                <b>{families.filter((f) => f.tested).length}</b> tested
              </span>
            )}
          </div>
        </header>

        {sections.map((section) => (
          <section key={section} className={styles.section}>
            {/* On the section's own page the h1 already says it; a second 'Charts' under 'Charts' is a heading
                about itself. The count stays. */}
            {!only && (
              <h2 className={styles.h2}>
                {section}
                <span className={styles.count}>{groups.get(section)!.length}</span>
              </h2>
            )}
            <div className={styles.grid}>
              {[...groups.get(section)!]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((family) => {
                  const Tag = documentedIds.has(family.id) ? Link : 'div';
                  return (
                  <Tag
                    key={family.id}
                    className={styles.card}
                    {...(documentedIds.has(family.id)
                      ? { to: `${family.nextOnly ? '/docs/next' : '/docs'}/components/${family.id}` }
                      : {})}
                  >
                    {hasCard.has(family.id) ? (
                      <span className={styles.thumb}>
                        {/* The component itself, drawn in white on the field and captured whole — `contain`, never a crop. */}
                        <img src={`/redrick/cards/${family.id}.png`} alt='' loading='lazy' />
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
