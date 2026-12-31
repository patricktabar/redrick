import { describe, expect, it } from 'vitest';
import { handlers } from '../src/tools.ts';

const parse = (result: { content: { text: string }[] }) =>
  JSON.parse(result.content[0]!.text) as Record<string, any>;

describe('catalogue discoverability', () => {
  it('list_families carries aliases and get_family carries whenToUse', () => {
    const list = parse(handlers.list_families());
    const tabsNav = list.families.find((family: { id: string }) => family.id === 'tabs-nav');
    expect(tabsNav.aliases).toContain('tabs navigation links');
    const family = parse(handlers.get_family({ id: 'tabs-nav' }));
    expect(family.aliases.length).toBeGreaterThanOrEqual(2);
    expect(family.whenToUse).toContain('NavTabs');
    expect(family.whenToUse).toContain('Tabs');
  });

  it('search_docs ranks alias matches first: tabs navigation links reaches tabs-nav', () => {
    const out = parse(handlers.search_docs({ query: 'tabs navigation links' }));
    expect(out.hits[0].id).toBe('tabs-nav');
  });

  it('unknown family errors return the closest ids', () => {
    const docs = parse(handlers.get_docs({ id: 'tabs-nv' }));
    expect(docs.error).toContain('unknown family');
    expect(docs.didYouMean).toContain('tabs-nav');
    const family = parse(handlers.get_family({ id: 'combobx' }));
    expect(family.didYouMean).toContain('combo-box');
  });
});
