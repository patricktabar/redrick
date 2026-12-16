import Layout from '@theme/Layout';
import styles from './studio.module.css';

/**
 * The Studio is its own build (`apps/theme-studio`), copied into `static/studio/` by the site's prepare step and
 * built for this sub-path so its asset URLs resolve. It is mounted rather than reimplemented: a second theme
 * picker would be a second truth about what a preset looks like.
 */
export default function Studio() {
  return (
    <Layout
      title='Studio'
      description='Fourteen presets, twelve OKLCH steps, contrast measured on every pair.'
      wrapperClassName={styles.wrapper}
    >
      <div className={styles.main}>
        <header className={styles.head}>
          <h1 className={styles.h1}>Studio</h1>
          <p className={styles.p}>
            Fourteen presets, twelve OKLCH steps per palette, and the contrast of every pair computed before you
            choose it. It reads the same token files the packages ship, so what you see is what you install.
          </p>
        </header>
        <div className={styles.frame}>
          <iframe
            title='Redrick Studio'
            src='/redrick/studio-app/index.html'
            className={styles.iframe}
            loading='lazy'
          />
        </div>
      </div>
    </Layout>
  );
}
