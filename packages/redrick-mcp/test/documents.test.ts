import { describe, expect, it } from 'vitest';
import { loadDocument } from '../src/data.ts';

/**
 * The two resources are the same bytes as the shipped files: if they ever diverge, an agent connected to the
 * server reads one thing and the repo says another.
 */
describe('agent documents', () => {
  it('serves AGENTS.md with the inventory it promises', () => {
    const agents = loadDocument('AGENTS.md');
    expect(agents).toContain('# AGENTS.md');
    expect(agents).toContain('## Inventory');
    expect(agents).toMatch(/@patricktabar\/redrick-react\/button/);
  });

  it('serves DESIGN.md as the getdesign schema', () => {
    const design = loadDocument('DESIGN.md');
    expect(design.startsWith('---')).toBe(true);
    for (const key of ['colors:', 'typography:', 'rounded:', 'spacing:', 'components:']) {
      expect(design).toContain(key);
    }
    expect(design).toMatch(/\{colors\.[a-z-]+\}/);
  });
});
