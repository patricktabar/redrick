import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Content components size themselves from their container, never from the window. A viewport width query
 * silently ignores the panel or sidebar that actually constrains the component, so a component sheet may
 * not read the window's width.
 *
 * The shell is the one place that legitimately measures the window: app-shell, page and sidebar decide how
 * the frame is laid out. Everything else in `src/components` has to ask its own container.
 */
const ROOT = process.cwd();
const COMPONENTS = join(ROOT, 'src/components');
const SHELL_ALLOWLIST = new Set([
  'components/app-shell/app-shell.css',
  'components/page/page.css',
  'components/sidebar/sidebar.css',
]);

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** A viewport `@media` query whose condition tests inline width, however it is spelled. */
const VIEWPORT_WIDTH_MEDIA = /@media\b[^{]*\([^)]*\bwidth\b/;

const files = cssFiles(COMPONENTS);

describe('component sheets measure their container, not the window', () => {
  it('finds the component stylesheets', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('uses no viewport width @media outside the shell allowlist', () => {
    const offenders = files
      .map((file) => ({ id: relative(ROOT, file), css: stripComments(readFileSync(file, 'utf8')) }))
      .filter(({ id, css }) => !SHELL_ALLOWLIST.has(id) && VIEWPORT_WIDTH_MEDIA.test(css))
      .map(({ id }) => id);
    expect(offenders).toEqual([]);
  });

  it('keeps the seven converted families on container queries', () => {
    const converted = [
      'components/schedule/schedule.css',
      'components/split-view/split-view.css',
      'components/carousel/carousel.css',
      'components/description-list/description-list.css',
      'components/action-button/action-button.css',
      'components/transfer-list/transfer-list.css',
      'components/pagination/pagination.css',
    ];
    const withoutContainerQuery = converted.filter(
      (id) => !/@container\b/.test(readFileSync(join(ROOT, 'src', id), 'utf8')),
    );
    expect(withoutContainerQuery).toEqual([]);
  });
});
