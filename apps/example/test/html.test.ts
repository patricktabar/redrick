import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The document shell is the one thing the component tests cannot see: rsbuild only uses index.html
 * when `html.template` points at it, and losing it silently drops <html lang> (axe: html-has-lang).
 */
describe('document shell', () => {
  const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');

  it('declares a language', () => {
    expect(html).toMatch(/<html[^>]+lang="[a-z]{2}"/);
  });

  it('has a title and a root element', () => {
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toContain('id="root"');
  });

  it('is the template the bundler uses', () => {
    expect(readFileSync(join(process.cwd(), 'rsbuild.config.ts'), 'utf8')).toContain("template: './index.html'");
  });
});
