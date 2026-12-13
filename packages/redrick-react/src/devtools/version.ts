/**
 * The `@patricktabar/redrick-react` version, stamped by `build.mjs` into `dist/devtools/version.js`.
 *
 * The number lives in `package.json` and in nowhere else: the build reads it and writes this module's compiled
 * output, so the banner in `dist` reports the release that was actually built. The value below is the source
 * placeholder — it exists so `tsc` and `vitest` can resolve the import, and it is not what ships. A banner that
 * reports the previous release after a bump is worse than no banner, which is why nothing here is typed by hand.
 */
export const REDRICK_VERSION: string = '0.0.0-dev';
