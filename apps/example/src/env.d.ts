/**
 * Stylesheets are imported for their side effects; the bundler resolves them, TypeScript needs to
 * be told they exist.
 */
declare module '*.css';
