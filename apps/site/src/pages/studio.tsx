import Layout from '@theme/Layout';
import styles from './studio.module.css';
import studio from '../data/studio.json';

/**
 * The Studio is its own build (`apps/theme-studio`), copied into `static/studio-app/` by the site's prepare step
 * and built for that sub-path so its asset URLs resolve. It is mounted rather than reimplemented: a second theme
 * picker would be a second truth about what a preset looks like.
 *
 * No heading above it. A page that introduces an application and then frames it gives the reader two headers and
 * three scrollbars, and the application's own chrome already says what it is.
 */
export default function Studio() {
  return (
    <Layout
      title='Studio'
      description='Fourteen presets, twelve OKLCH steps, contrast measured on every pair.'
      // The footer is page furniture, and this page is an application: it would add the one scrollbar the
      // application already has, an inch below it.
      noFooter
    >
      <div className={styles.main}>
        <iframe
          title='Redrick Studio'
          src={`/redrick/studio-app/index.html?v=${studio.version}`}
          className={styles.iframe}
        />
      </div>
    </Layout>
  );
}
