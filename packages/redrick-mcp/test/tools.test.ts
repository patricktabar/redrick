import { describe, expect, it } from 'vitest';
import { handlers } from '../src/tools.ts';
import { loadTokens, tokensFor } from '../src/data.ts';

const parse = (result: { content: { text: string }[] }) => JSON.parse(result.content[0]?.text ?? '{}');

describe('redrick-mcp tools', () => {
  it('lists every family with its import specifier', () => {
    const out = parse(handlers.list_families());
    expect(out.count).toBeGreaterThanOrEqual(47);
    const button = out.families.find((f: { id: string }) => f.id === 'button');
    expect(button.import).toBe('@patricktabar/redrick-react/button');
  });

  it('filters families by tier and status', () => {
    const out = parse(handlers.list_families({ tier: 'D' }));
    expect(out.families.every((f: { tier: string }) => f.tier === 'D')).toBe(true);
    const tested = parse(handlers.list_families({ status: 'tested' }));
    expect(tested.count).toBeGreaterThan(40);
  });

  it('describes one family with parts and variables', () => {
    const out = parse(handlers.get_family({ id: 'date-picker' }));
    expect(out.name).toBe('DatePicker');
    expect(out.parts.length).toBeGreaterThan(3);
    expect(out.parts).toContain('Group');
    expect(out.import.styles).toContain('/date-picker/styles.css');
  });

  it('reports an unknown family as an error payload', () => {
    expect(parse(handlers.get_family({ id: 'nope' })).error).toMatch(/unknown family/);
  });

  it('reads tokens from the built stylesheet', () => {
    const all = loadTokens();
    expect(all.length).toBeGreaterThan(250);
    const spacing = tokensFor('space');
    expect(spacing.length).toBeGreaterThan(8);
    expect(spacing[0]?.name.startsWith('--rdk-space-')).toBe(true);
  });

  it('generates a theme and reports the audit', () => {
    const out = parse(handlers.generate_theme({ neutral: '#71717a', accent: '#4f46e5' }));
    expect(out.error).toBeUndefined();
    expect(out.css).toContain('[data-rdk-theme');
    expect(out.ok).toBe(true);
  });

  it('rejects a theme request with no colours', () => {
    expect(parse(handlers.generate_theme({})).error).toMatch(/required/);
  });
});
