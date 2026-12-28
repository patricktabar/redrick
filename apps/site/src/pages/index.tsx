import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './index.module.css';
import { registry } from '@patricktabar/redrick-react/registry';

/**
 * The homepage. Every value here comes from the site theme in `custom.css`, which in turn takes its four
 * colours from the Storybook manager — so the page, the workshop and the docs are one brand.
 */

const entries = [
  {
    kind: 'Docs',
    title: 'Guides',
    body: 'Forms, tables, density, accessibility: how it composes, not only what exists.',
    to: '/docs',
  },
  {
    kind: 'MCP',
    title: 'Catalogue',
    body: 'Ten tools over your code: families, tokens, contrast ratios, verified snippets.',
    to: '/docs/mcp',
  },
  {
    kind: 'Studio',
    title: 'Themes',
    body: 'Fourteen presets, measured contrast, the palette generated in front of you.',
    to: '/studio',
  },
];

/**
 * The ecosystem, named.
 *
 * A reader arriving from a search engine sees components and assumes one package; the system is nine, and they
 * ship together — one version, always. The list is the map: what each package answers, before the reader has to
 * discover it by following an import.
 */
const packages: Array<[string, string]> = [
  ['redrick-react', `${registry.length} component families: React Aria behaviour, plain CSS surfaces, tokens for every value.`],
  ['redrick-react-charts', 'Four plots and two shapes, coloured only by chart tokens, each with its table.'],
  ['redrick-data-table', 'TanStack for the model, React Aria for the semantics, Redrick for the surface.'],
  ['redrick-tokens', 'DTCG JSON compiled into CSS custom properties, JS and the schema design tools read.'],
  ['redrick-themes', 'Light and dark palettes on twelve-step OKLCH ramps, ready to switch at runtime.'],
  ['redrick-fonts', 'The serif, sans and mono trio, as @font-face CSS and font files.'],
  ['redrick-formats', 'Intl wrapped once: numbers, currency, dates, bytes, durations.'],
  ['redrick-mcp', 'The catalogue as a service: ten tools that answer with our own documentation.'],
  ['redrick-agents', 'AGENTS.md and DESIGN.md — how to write code with Redrick, in the form a model reads.'],
];

const numbers = [
  [String(registry.length), 'families'],
  ['47', 'glyphs'],
  ['9', 'packages in lockstep'],
  ['0', 'overrides needed'],
];

export default function Home() {
  return (
    <Layout
      title='The design system your agent can read'
      description='Redrick is a React design system with a catalogue agents can query: components, tokens and contrast ratios served over MCP.'
    >
      <header className={styles.header}>
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>{`agentic first · React 19 · ${registry.length} families`}</p>
            <h1 className={styles.h1}>
              <span className={styles.brand}>
                <span className={styles.brandRed}>Red</span>
                <span className={styles.brandDark}>rick</span>.
              </span>{' '}
              A design system your agent can <span className={styles.grad}>read</span>.
            </h1>
            <p className={styles.lede}>
              Not just components: <b>a catalogue you can ask</b>. The MCP server and the{' '}
              <code>agents</code> packages answer “does it exist?”, “how do I use it?”, “at what
              contrast?” — so whoever writes the code, a person or an agent, does not guess.
            </p>

            <div className={styles.install}>
              <code className={styles.cmd}>
                <i>npm i</i> @patricktabar/redrick-react
              </code>
              <code className={styles.cmd}>
                <i>npx -y</i> @patricktabar/redrick-mcp
              </code>
            </div>

            <div className={styles.cta}>
              <Link className={styles.btnPrimary} to='/docs'>
                Read the guides
              </Link>
              <Link className={styles.btnGhost} to='/studio'>
                Open the Studio
              </Link>
              <Link className={styles.btnGhost} to='/docs/mcp'>
                Use the MCP
              </Link>
            </div>
          </div>

          <div className={styles.art} aria-hidden='true'>
            <img src='/redrick/img/octopus.png' alt='' />
          </div>
        </div>
      </header>

      <section className={styles.band}>
        <div className={styles.wrap}>
          <div className={styles.bandGrid}>
            <div>
              <h2 className={styles.bandH2}>
                One consumer in three is an <em>agent</em>.
              </h2>
              <p className={styles.bandP}>
                The catalogue is not a site to browse: it is a service. Ten tools read the same
                documentation pages, the same tokens, the same stories — and refuse to invent.
              </p>
              <div className={styles.twoCol}>
                <div>
                  <h4>redrick-mcp</h4>
                  <code>search_docs · get_family · check_snippet</code>
                </div>
                <div>
                  <h4>redrick-agents</h4>
                  <code>AGENTS.md · DESIGN.md</code>
                </div>
              </div>
            </div>

            <div className={styles.term}>
              <span className={styles.who}>agent ›</span> is there a way to filter a table without
              remounting it?
              {'\n\n'}
              <span className={styles.q}>mcp ›</span>{' '}
              <span className={styles.call}>get_family(&#39;data-table&#39;)</span>
              {'\n'}
              <span className={styles.answer}>
                {'  '}parts: Root · Header · Body · Row · Cell · Toolbar · SelectionBar · AddRow
                {'\n'}
                {'  '}vars: --rdk-table-row-height, --rdk-table-grid{'\n'}
                {'  '}notes: filtering is the consumer&#39;s; sorting is ours
              </span>
              {'\n\n'}
              <span className={styles.who}>agent ›</span> and the label on the “add row” button?
              {'\n\n'}
              <span className={styles.q}>mcp ›</span>{' '}
              <span className={styles.call}>search_docs(&#39;add row&#39;)</span>
              {'\n'}
              <span className={styles.answer}>
                {'  '}labels=&#123;&#123; addRow: &#39;Add row&#39; &#125;&#125; — English is only the
                default{'\n'}
                {'  '}verified: components/data-table/data-table.mdx
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.wrap}>
        <div className={styles.entries}>
          {entries.map((entry) => (
            <Link key={entry.kind} className={styles.card} to={entry.to}>
              <span className={styles.kind}>{entry.kind}</span>
              <h3>{entry.title}</h3>
              <p>{entry.body}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className={styles.strip}>
        <div className={`${styles.wrap} ${styles.statRow}`}>
          {numbers.map(([value, label]) => (
            <div key={label} className={styles.stat}>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`${styles.wrap} ${styles.eco}`}>
        <div className={styles.ecoHead}>
          <h2 className={styles.ecoH2}>Nine packages, one version.</h2>
          <p className={styles.ecoP}>
            Redrick ships in lockstep: the tokens the CSS reads, the themes that recolour them, the fonts, the
            formatters, the table, the charts, the families, and the two documents an agent works from — all at
            the same version, so nothing has to be reconciled by hand.
          </p>
        </div>
        <div className={styles.ecoGrid}>
          {packages.map(([name, body]) => (
            <a
              key={name}
              className={styles.pkg}
              href={`https://www.npmjs.com/package/@patricktabar/${name}`}
              rel='noreferrer'
            >
              <code>@patricktabar/{name}</code>
              <span>{body}</span>
            </a>
          ))}
        </div>
      </div>

      <div className={`${styles.wrap} ${styles.studio}`}>
        <div>
          <h2 className={styles.studioH2}>The theme, watched while it changes.</h2>
          <p className={styles.studioP}>
            Fourteen presets, twelve OKLCH steps per palette, the contrast computed for every pair
            before you choose it. What you see is what you ship — because it is the same token.
          </p>
          <Link className={styles.btnPrimary} to='/studio'>
            Open the Studio →
          </Link>
        </div>
        <div>
          <div className={styles.swatches}>
            {['#fdf3f3', '#f7d4d1', '#e8a29e', '#cf5f5c', '#b3232d', '#7d1418'].map((color) => (
              <div key={color} className={styles.swatch} style={{ background: color }} />
            ))}
          </div>
          <div className={styles.swatchLabels}>
            {['1', '3', '5', '7', '9', '12'].map((step) => (
              <span key={step}>{step}</span>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
