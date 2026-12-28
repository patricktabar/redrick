/**
 * Stylesheets are imported for their side effects; the bundler resolves them, TypeScript needs to
 * be told they exist. Declared here rather than in each package because the app compiles the
 * component sources directly through the workspace export map.
 */
declare module '*.css';
declare module '*.svg';
