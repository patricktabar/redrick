import { describe, expect, it } from 'vitest';
import { loadDocument } from '../src/data.ts';
import { handlers } from '../src/tools.ts';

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
    // The file opens with the generated marker, then the YAML front matter — the schema starts at the rule.
    expect(design).toContain('REDRICK-AGENTS-GENERATED');
    expect(design).toMatch(/^---$/m);
    for (const key of ['colors:', 'typography:', 'rounded:', 'spacing:', 'components:']) {
      expect(design).toContain(key);
    }
    expect(design).toMatch(/\{colors\.[a-z-]+\}/);
  });

  it('serves both documents as tools, not only as resources', () => {
    const agents = JSON.parse(handlers.get_agents_md().content[0]!.text) as { id: string; markdown: string };
    expect(agents.id).toBe('AGENTS.md');
    expect(agents.markdown).toContain('# AGENTS.md');
    const design = JSON.parse(handlers.get_design_md().content[0]!.text) as { id: string; markdown: string };
    expect(design.id).toBe('DESIGN.md');
    expect(design.markdown).toContain('REDRICK-AGENTS-GENERATED');
  });
});
