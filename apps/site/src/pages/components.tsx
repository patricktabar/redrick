import Layout from '@theme/Layout';
import styles from './components.module.css';
import { registry } from '@patricktabar/redrick-react/registry';

/**
 * The gallery, generated from the registry the MCP server serves.
 *
 * This is the point of the registry being a data structure rather than a document: a family cannot be
 * shipped, documented and unlisted at the same time, because this page has no list of its own to forget.
 */

const tierLabel: Record<string, string> = {
  A: 'Core',
  B: 'Composite',
  C: 'Specialist',
};

export default function Components() {
  const byTier = registry.reduce<Record<string, typeof registry>>((acc, family) => {
    (acc[family.tier] ??= []).push(family);
    return acc;
  }, {});

  const tiers = Object.keys(byTier).sort();
  const tested = registry.filter((f) => f.status === 'tested').length;

  return (
    <Layout
      title='Components'
      description='Every family in Redrick, generated from the same registry the MCP server reads.'
    >
      <div className={styles.main}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>generated · {registry.length} families</p>
          <h1 className={styles.h1}>Components</h1>
          <p className={styles.lede}>
            Every family is a namespace of parts, and every part has one job. This list is not written by
            hand: it is the registry the MCP server answers from, so a family cannot be shipped, documented
            and unlisted at the same time.
          </p>
          <div className={styles.meta}>
            <span>
              <b>{registry.length}</b> families
            </span>
            <span>
              <b>{tested}</b> at tested status
            </span>
            <span>
              <b>{registry.reduce((n, f) => n + f.parts.length, 0)}</b> parts
            </span>
          </div>
        </header>

        {tiers.map((tier) => (
          <section key={tier} className={styles.section}>
            <h2 className={styles.h2}>
              {tierLabel[tier] ?? tier}
              <span className={styles.count}>{byTier[tier].length}</span>
            </h2>
            <div className={styles.grid}>
              {byTier[tier].map((family) => (
                <article key={family.id} className={styles.card} id={family.id}>
                  <h3 className={styles.cardTitle}>{family.name}</h3>
                  <code className={styles.cardId}>.rdk-{family.id}</code>
                  <p className={styles.parts}>
                    {family.parts.slice(0, 6).join(' · ')}
                    {family.parts.length > 6 ? ` · +${family.parts.length - 6}` : ''}
                  </p>
                  <div className={styles.axes}>
                    {family.axes.size ? <span>size</span> : null}
                    {family.axes.variant ? <span>variant</span> : null}
                    {family.axes.tone ? <span>tone</span> : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Layout>
  );
}
