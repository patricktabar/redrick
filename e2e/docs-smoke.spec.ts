import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type ConsoleMessage } from '@playwright/test';

/**
 * `docs:build` fails only when MDX or a story stops compiling. A page that throws while rendering still
 * builds: `<Canvas>` without an import, `of={undefined}`, a bare `Radio` outside its group, and the build
 * says "completed successfully". This pass loads every `--docs` id from the built `index.json` and fails
 * on the page errors, which is the only place those defects are visible.
 *
 * Every page must render its docs surface (`.sbdocs-wrapper`), show no Storybook error boundary
 * (`.sb-errordisplay`), and fire no uncaught page error. `index.json` cannot say how many canvases a page
 * should have, so the expected count comes from the page's own MDX: every `<Canvas` the source declares
 * must become a `.docs-story`. Prose-only pages (guides, foundations, CloseButton) legitimately declare
 * none.
 *
 * Requires `pnpm docs:build` — the server in `playwright.config.ts` serves `apps/docs/storybook-static`.
 */

interface IndexEntry {
  id: string;
  type: string;
  importPath?: string;
}

interface DocsPage {
  id: string;
  expectedCanvases: number;
}

const docsRoot = fileURLToPath(new URL('../apps/docs', import.meta.url));
const indexPath = join(docsRoot, 'storybook-static', 'index.json');

/** A `Canvas` in the source is one `.docs-story` in the built page, so the count is the expectation. */
function expectedCanvases(entry: IndexEntry): number {
  if (!entry.importPath?.endsWith('.mdx')) return 0;
  const source = readFileSync(join(docsRoot, entry.importPath), 'utf8');
  return source.match(/^\s*<Canvas[\s>]/gm)?.length ?? 0;
}

function loadDocsPages(): DocsPage[] {
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as { entries: Record<string, IndexEntry> };
  return Object.values(index.entries)
    .filter((entry) => entry.type === 'docs')
    .map((entry) => ({ id: entry.id, expectedCanvases: expectedCanvases(entry) }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

test('docs smoke: every --docs page renders without a runtime error', { tag: '@docs-smoke' }, async ({ page }) => {
  test.setTimeout(600_000);
  expect(
    existsSync(indexPath),
    `missing ${indexPath} — run \`pnpm docs:build\` before this spec (pnpm check does).`,
  ).toBe(true);

  const pages = loadDocsPages();
  const failures: string[] = [];
  let renderedCanvases = 0;

  for (const { id, expectedCanvases: expected } of pages) {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const onPageError = (error: Error) => pageErrors.push(error.message);
    const onConsole = (message: ConsoleMessage) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    };
    page.on('pageerror', onPageError);
    page.on('console', onConsole);

    try {
      await page.goto(`/iframe.html?id=${id}&viewMode=docs`, { waitUntil: 'load' });

      // Ready when the docs surface mounts or Storybook's error boundary fills in. That element is always
      // in the DOM, empty, so the condition reads its message rather than its existence.
      const settled = await page
        .waitForFunction(
          () =>
            Boolean(document.querySelector('.sbdocs-wrapper')) ||
            Boolean(document.querySelector('.sb-errordisplay #error-message')?.textContent?.trim()),
          undefined,
          { timeout: 15_000 },
        )
        .then(() => true)
        .catch(() => false);

      if (!settled) {
        failures.push(`${id} — did not render within 15s (no docs surface, no error boundary)`);
        continue;
      }
      // Let late effects and error boundaries show before measuring.
      await page.waitForTimeout(250);

      const canvases = await page.locator('.docs-story').count();
      const boundary = page.locator('.sb-errordisplay:visible');
      const boundaryVisible = (await boundary.count()) > 0;
      const boundaryText = boundaryVisible
        ? ((
            await boundary
              .first()
              .innerText()
              .catch(() => '')
          ).split('\n')[0] ?? '')
        : '';
      const surface =
        (await page
          .locator('.sbdocs-wrapper')
          .first()
          .textContent({ timeout: 1_000 })
          .catch(() => '')) ?? '';
      const renderError = consoleErrors.find((text) => text.startsWith('Error rendering story'));

      renderedCanvases += canvases;

      const reasons: string[] = [];
      if (pageErrors.length > 0) reasons.push(`threw: ${pageErrors[0]?.split('\n')[0]}`);
      if (boundaryVisible) reasons.push(`error boundary: ${boundaryText || 'story failed to render'}`);
      if (surface.trim().length === 0) reasons.push('docs surface did not render');
      if (canvases < expected) reasons.push(`rendered ${canvases}/${expected} canvases`);
      if (reasons.length === 0 && renderError) reasons.push(renderError);

      if (reasons.length > 0) failures.push(`${id} — ${reasons.join('; ')}`);
    } finally {
      page.off('pageerror', onPageError);
      page.off('console', onConsole);
    }
  }

  // The headline for the run: a passing smoke test is otherwise silent.
  // eslint-disable-next-line no-console
  console.log(`docs smoke: ${pages.length} pages checked, ${renderedCanvases} canvases rendered`);

  if (failures.length > 0) {
    throw new Error(
      `docs smoke: ${failures.length} of ${pages.length} docs pages failed at runtime\n\n` +
        failures.map((failure) => `  ${failure}`).join('\n'),
    );
  }
});
