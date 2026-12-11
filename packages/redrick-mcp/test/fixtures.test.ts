import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { handlers } from '../src/tools.ts';

const parse = (result: { content: { text: string }[] }) => JSON.parse(result.content[0]?.text ?? '{}');
const fixture = (name: string) => readFileSync(join(process.cwd(), 'test', 'fixtures', name), 'utf8');

/** The corpus is the regression suite for check_snippet: each bad file fails for a known reason. */
describe('check_snippet fixtures', () => {
  it.each([
    ['bad-unknown-family.tsx', 'unknown family'],
    ['bad-invented-part.tsx', 'not a part of'],
    ['bad-unknown-tag.tsx', 'not exported by'],
    // an off-token snippet must not pass green: literal colours are errors, not advice
    ['bad-literal-colour.tsx', 'literal colour'],
    ['bad-inline-colour.tsx', 'literal colour'],
  ])('%s fails', (file, reason) => {
    const out = parse(handlers.check_snippet({ code: fixture(file) }));
    expect(out.ok).toBe(false);
    expect(out.errors.join(' ')).toContain(reason);
  });

  it.each([['bad-rac-import.tsx', 'react-aria-components']])('%s warns', (file, reason) => {
    const out = parse(handlers.check_snippet({ code: fixture(file) }));
    expect(out.warnings.join(' ')).toContain(reason);
  });

  it('passes the good fixture', () => {
    const out = parse(handlers.check_snippet({ code: fixture('good-button.tsx') }));
    expect(out.ok).toBe(true);
    expect(out.errors).toEqual([]);
  });
});
