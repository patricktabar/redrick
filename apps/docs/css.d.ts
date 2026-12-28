declare module '*.css';
/** The install card is the site's CSS module, imported by the docs through DocPage. */
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}
declare module '*.woff2';
/** The docs stories import the theme studio's shell, which pulls `brand/wordmark/redrick-wordmark.svg` through rsbuild. */
declare module '*.svg';
