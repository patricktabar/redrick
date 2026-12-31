import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { handlers } from '../src/tools.ts';
import {
  docsFor,
  latestInventory,
  listFamilies,
  listInventoryVersions,
  loadTokens,
  tokensFor,
} from '../src/data.ts';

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

  it('lists 28 presets across 14 families', () => {
    const out = parse(handlers.list_presets());
    expect(out.count).toBe(28);
    expect(out.families).toHaveLength(14);
    expect(out.families[0].palette.neutral).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("returns a preset's overrides and selector", () => {
    const out = parse(handlers.get_preset({ id: 'kanagawa-dark' }));
    expect(out.selector).toBe('[data-rdk-theme="kanagawa-dark"]');
    expect(out.tokens['color.accent.9']).toMatch(/^#/);
    expect(parse(handlers.get_preset({ id: 'nope' })).error).toContain('unknown preset');
  });

  it('catches the mistakes agents make when writing from memory', () => {
    const out = parse(
      handlers.check_snippet({
        code: `
          import { Buton } from '@patricktabar/redrick-react/buton';
          import { Button as RACButton } from 'react-aria-components';
          const x = <Dialog.Bogus />;
          const style = { color: '#ff0000' };
        `,
      }),
    );
    expect(out.ok).toBe(false);
    expect(out.errors.join(' ')).toContain('unknown family');
    expect(out.warnings.join(' ')).toContain('react-aria-components');
    expect(out.errors.join(' ')).toContain('#ff0000');
  });

  it('accepts a correct snippet', () => {
    const out = parse(
      handlers.check_snippet({
        code: `import { Button } from '@patricktabar/redrick-react/button';
               const x = <Button emphasis='outline'>Save</Button>;`,
      }),
    );
    expect(out.ok).toBe(true);
    expect(out.errors).toEqual([]);
  });

  it('resolves an arbitrary value that holds a token, by shape', () => {
    const out = parse(
      handlers.check_snippet({
        code: `const x = <div className="border-[color:var(--rdk-color-border-subtle)] rounded-[var(--rdk-radius-control)]" />;`,
      }),
    );
    // Correct code: no warning about a class that is a token reference wearing an arbitrary value.
    expect(out.warnings.filter((w: string) => w.includes('unmapped'))).toEqual([]);
    expect(out.mapped['border-[color:var(--rdk-color-border-subtle)]']).toEqual({
      token: '--rdk-color-border-subtle',
    });
  });

  it('warns when the token inside the arbitrary value does not exist', () => {
    const out = parse(
      handlers.check_snippet({ code: `const x = <div className="border-[color:var(--rdk-color-border-subtel)]" />;` }),
    );
    // The existing token scan speaks first, and with suggestions; the class rule must not add noise on top.
    expect(out.warnings.join(' ')).toContain('unknown token --rdk-color-border-subtel');
    expect(out.mapped['border-[color:var(--rdk-color-border-subtel)]']).toEqual({
      token: '--rdk-color-border-subtel (unknown)',
    });
  });

  it('leaves layout utilities alone, variants included', () => {
    const out = parse(
      handlers.check_snippet({
        code: `const x = <div className="shrink-0 group-focus-within:block flex items-center" />;`,
      }),
    );
    expect(out.warnings.filter((w: string) => w.includes('unmapped'))).toEqual([]);
  });

  it('flags an import the family does not export', () => {
    const out = parse(handlers.check_snippet({ code: "import { Buton } from '@patricktabar/redrick-react/button';" }));
    expect(out.ok).toBe(false);
    expect(out.errors[0]).toContain('not exported by Button');
  });

  it('rejects a package name Redrick does not ship', () => {
    for (const specifier of ['@redrick/ui', '@patricktabar/redrick', 'redrick-ui']) {
      const out = parse(handlers.check_snippet({ code: `import { Button } from '${specifier}';` }));
      expect(out.ok).toBe(false);
      expect(out.errors[0]).toContain('is not a package Redrick ships');
    }
  });

  it('warns when a Redrick component is imported from a foreign package', () => {
    const out = parse(handlers.check_snippet({ code: "import { Button } from 'my-ui-kit';" }));
    expect(out.errors).toEqual([]);
    expect(out.warnings[0]).toContain('@patricktabar/redrick-react/button');
  });

  it('routes an intent to the page archetype that fits it', () => {
    const dash = parse(handlers.plan_page({ intent: 'a page to watch deploys and act on failures' }));
    expect(dash.matched.id).toBe('dashboard');
    expect(dash.plan.sections[0]).toContain('Page.Header');
    expect(dash.plan.rhythm).toContain('space-800');
    expect(dash.checklist.length).toBeGreaterThan(2);

    expect(parse(handlers.plan_page({ intent: 'sign in page' })).matched.id).toBe('auth');
    expect(parse(handlers.plan_page({ intent: 'where do I change notification preferences' })).matched.id).toBe('settings');
    expect(parse(handlers.plan_page({ intent: 'browse all customers' })).matched.id).toBe('list-detail');
  });

  it('checks a page against the rules its pattern states', () => {
    const out = parse(
      handlers.check_plan({
        code: `
          <Button>Save</Button><Button emphasis='solid'>Publish</Button><Button>Delete</Button>
          <DataTable data={rows} columns={cols} />
          <AreaChart data={d} />
          <div style={{ marginTop: 13, color: '#ff0000' }} />
        `,
      }),
    );
    expect(out.ok).toBe(false);
    expect(out.errors.join(' ')).toContain('3 primary actions');
    expect(out.errors.join(' ')).toContain('#ff0000');
    expect(out.errors.join(' ')).toContain('aria-label');
    expect(out.warnings.join(' ')).toContain('off the space ladder');
    expect(out.warnings.join(' ')).toContain('ChartTable');
  });

  it('catches type roles used against the role table', () => {
    const out = parse(
      handlers.check_plan({
        code: `
          <Text size='title-lg'>Projects</Text>
          <Text size='display-lg'>A headline</Text>
          <Text size='title-md'>This sentence is far too long to be a title role at eighty-one characters or more, which is the point</Text>
          <Text size='code'>The build failed because the cache was empty</Text>
        `,
      }),
    );
    const all = out.warnings.join(' | ');
    expect(all).toContain('page-title roles');
    expect(all).toContain('that is a sentence');
    expect(all).toContain('mono used for prose');
  });

  it('lints a snippet without errors, and still says it cannot measure the plan', () => {
    const out = parse(
      handlers.check_plan({
        code: `<Button emphasis='solid'>Create project</Button>
               <DataTable data={rows} columns={cols} aria-label='Projects' />
               <AreaChart data={d} /><ChartTable data={d} />`,
      }),
    );
    // the snippet itself is clean — no literal colour, no missing table name, no chart without its table
    expect(out.errors.join(' ')).not.toContain('literal colour');
    expect(out.errors.join(' ')).not.toContain('aria-label');
    // …but order, rhythm and blocked slots are not in a snippet, so this is not a pass
    expect(out.ok).toBe(false);
    expect(out.structural).toBe(false);
  });

  it('checks a declared plan against its archetype: order, stages and rhythm', () => {
    const out = parse(
      handlers.check_plan({
        pattern: 'dashboard',
        sections: [
          { family: 'Page.Header' },
          { family: 'MetricsCard', spacingAbove: 32 },
          { family: 'Banner', spacingAbove: 24 },
          { family: 'DataTable', spacingAbove: 30 },
          { name: 'Marketing footer', spacingAbove: 24 },
        ],
      }),
    );
    expect(out.ok).toBe(true);
    expect(out.warnings.join(' | ')).toContain('out of order');
    expect(out.warnings.join(' | ')).toContain('30px is off the ladder');
    expect(out.warnings.join(' | ')).toContain('is not one of the stages of');
    expect(out.measured.blocks).toBe(5);
  });

  it('refuses a plan whose first block is not a header', () => {
    const out = parse(handlers.check_plan({ pattern: 'auth', sections: [{ family: 'TextField' }, { family: 'Button' }] }));
    expect(out.ok).toBe(false);
    expect(out.errors.join(' ')).toContain('not a page header');
  });

  it('names an unknown pattern instead of pretending to check it', () => {
    const out = parse(handlers.check_plan({ pattern: 'nope', sections: [{ family: 'Page.Header' }] }));
    expect(out.ok).toBe(false);
    expect(out.errors.join(' ')).toContain('unknown pattern');
  });

  it('admits when no archetype fits instead of guessing', () => {
    const out = parse(handlers.plan_page({ intent: 'zebra' }));
    expect(out.matched).toBeNull();
    expect(out.note).toContain('does not have a pattern');
  });

  it('needs a curated keyword: a body-only score cannot declare a match', () => {
    // "hairline" is in the prose of search and admin-table, in no intent list and in no pattern's name.
    const out = parse(handlers.plan_page({ intent: 'hairline' }));
    expect(out.matched).toBeNull();
    expect(out.note).toContain('no pattern keyword matched');
    expect(out.note).toContain('hairline');
    expect(out.alternatives.length).toBeGreaterThan(0);
  });

  it('returns no match for an intent in another language instead of a confident wrong one', () => {
    const out = parse(handlers.plan_page({ intent: 'una pagina per controllare le fatture dei clienti' }));
    expect(out.matched).toBeNull();
    expect(out.note).toContain('no pattern keyword matched');
  });

  it('routes the verbs a record page is asked for to record', () => {
    const out = parse(handlers.plan_page({ intent: 'review a quote and send it to the client' }));
    expect(out.matched?.id).toBe('record');
  });

  it('every pattern carries a non-empty intent list', () => {
    const dir = join(process.cwd(), '..', '..', 'docs', 'patterns');
    const files = readdirSync(dir).filter((file) => file.endsWith('.md') && !file.startsWith('_'));
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const file of files) {
      const text = readFileSync(join(dir, file), 'utf8');
      const intent = /^intent:\s*(.+)$/m.exec(text)?.[1]?.trim() ?? '';
      expect(intent.split(/\s+/).filter(Boolean).length, `${file} has an intent list`).toBeGreaterThan(0);
    }
  });

  it('lists the archetypes with what each is for', () => {
    const out = parse(handlers.list_patterns());
    expect(out.count).toBeGreaterThanOrEqual(6);
    expect(out.patterns.every((row: { sources: string[] }) => row.sources.length > 0)).toBe(true);
    expect(out.patterns.map((row: { id: string }) => row.id)).toEqual(
      expect.arrayContaining(['dashboard', 'auth', 'settings', 'list-detail', 'first-run', 'form-page']),
    );
  });

  it('maps HTML elements onto families and names what does not map', () => {
    const out = parse(
      handlers.migrate_html({
        html: `<div class="card"><button class="btn">Save</button><input type="email" style="color:#333" /><table><tr><td>1</td></tr></table><blink>x</blink></div>`,
      }),
    );
    const families = out.mapped.map((row: { family: string }) => row.family);
    expect(families).toEqual(expect.arrayContaining(['Button', 'TextField', 'DataTable']));
    expect(out.absorbed).toEqual(expect.arrayContaining(['tr', 'td']));
    expect(out.gaps[0]).toContain('<blink>');
    expect(out.warnings.join(' ')).toContain('inline style');
  });

  it('returns one token by exact name', () => {
    const out = parse(handlers.get_token({ name: 'color-bg-canvas' }));
    expect(out.name).toBe('--rdk-color-bg-canvas');
    expect(parse(handlers.get_token({ name: 'nope' })).error).toContain('unknown token');
  });

  it("states a family's not-yet list alongside its API", () => {
    const out = parse(handlers.get_family({ id: 'toast' }));
    expect(out.docsPage).toBe(true);
    expect(out.notYet.length).toBeGreaterThan(2);
    expect(out.notYet.join(' ').toLowerCase()).toContain('promise');
  });

  it('serves a family docs page', () => {
    const out = parse(handlers.get_docs({ id: 'button' }));
    expect(out.mdx).toContain('# Button');
    expect(parse(handlers.get_docs({ id: 'nope' })).error).toContain('unknown family');
    const devtools = parse(handlers.get_docs({ id: 'devtools' }));
    expect(devtools.id).toBe('devtools');
    expect(devtools.mdx).toContain('RedrickDevTools');
  });

  it('audits without emitting css', () => {
    const out = parse(handlers.audit_theme({ neutral: '#71717a', accent: '#4f46e5' }));
    expect(out.ok).toBe(true);
    expect(out.pairs.length).toBeGreaterThan(3);
    expect(out.css).toBeUndefined();
  });

  it('searches sections, not whole pages', () => {
    const out = parse(handlers.search_docs({ query: 'pinned column' }));
    expect(out.count).toBeGreaterThan(0);
    expect(out.hits[0].source).toBeDefined();
    expect(out.hits[0].snippet.length).toBeGreaterThan(10);
    expect(parse(handlers.search_docs({})).error).toMatch(/query is required/);
  });

  it('serves the getting-started guide: install, the theme attribute, the devtools window', () => {
    const answer = parse(handlers.get_guide({ id: 'getting-started' }));
    expect(answer.mdx).toContain('data-rdk-theme');
    expect(answer.mdx).toContain('RedrickDevTools');
    expect(answer.mdx).toContain('RedrickProvider');
  });

  it('serves the devtools guide: the mount, the provider and the shortcut', () => {
    const answer = parse(handlers.get_guide({ id: 'devtools' }));
    expect(answer.mdx).toContain('RedrickDevTools');
    expect(answer.mdx).toContain('RedrickProvider');
    expect(answer.mdx).toContain('Ctrl+Alt+Shift+D');
  });

  it('lists and serves the cross-family guides', () => {
    const list = parse(handlers.list_guides());
    const ids = list.guides.map((g: { id: string }) => g.id);
    expect(ids).toContain('forms');
    expect(ids).toContain('data-tables');
    expect(ids).toContain('devtools');
    expect(ids).toContain('getting-started');
    const guide = parse(handlers.get_guide({ id: 'forms' }));
    expect(guide.mdx).toContain('# Forms');
    expect(parse(handlers.get_guide({ id: 'nope' })).error).toMatch(/no guide/);
  });

  it('serves the parity analysis whole and per family', () => {
    const whole = parse(handlers.get_parity());
    expect(whole.md).toContain('## 1. Dialog');
    const dialog = parse(handlers.get_parity({ family: 'dialog' }));
    expect(dialog.md).toContain('alertdialog');
    expect(parse(handlers.get_parity({ family: 'nope' })).error).toMatch(/no section/);
  });

  it('flags a token that does not exist and accepts one that does', () => {
    const bad = parse(handlers.check_snippet({ code: 'const s = { color: var(--rdk-color-nope) };' }));
    expect(bad.warnings.join(' ')).toContain('unknown token --rdk-color-nope');
    const good = parse(handlers.check_snippet({ code: 'const s = { color: var(--rdk-color-fg-default) };' }));
    expect(good.warnings.filter((w: string) => w.includes('unknown token'))).toEqual([]);
  });

  /*
   * The semantic-class layer. The migration surface is Tailwind class strings; before this the
   * exact snippet below answered ok:true with warnings:[] because only hex was inspected.
   */
  it('maps the consumer semantic classes instead of ignoring them', () => {
    const out = parse(
      handlers.check_snippet({ code: '<button className="bg-canvas text-ink border border-line">Go</button>' }),
    );
    expect(out.ok).toBe(true);
    expect(out.mapped['bg-canvas']).toEqual({ 'background-color': '--rdk-color-bg-canvas' });
    expect(out.mapped['text-ink']).toEqual({ color: '--rdk-color-fg-default' });
    expect(out.mapped['border-line']).toEqual({ 'border-color': '--rdk-color-border-default' });
  });

  it('warns on a semantic class the mapping does not know', () => {
    const out = parse(handlers.check_snippet({ code: '<div className="bg-brand-500">x</div>' }));
    expect(out.warnings.join(' ')).toContain('unmapped class "bg-brand-500"');
  });

  it('does not warn on neutral layout utilities', () => {
    const out = parse(
      handlers.check_snippet({ code: '<div className="flex items-center gap-4 p-2 text-sm font-medium">x</div>' }),
    );
    expect(out.warnings.filter((warning: string) => warning.includes('unmapped class'))).toEqual([]);
  });

  it('warns when the consumer has no mapping at all', () => {
    const out = parse(handlers.check_snippet({ code: '<div className="bg-canvas">x</div>', consumer: 'nope' }));
    expect(out.warnings.join(' ')).toContain('no mapping for consumer "nope"');
  });

  it('serves the mapping as data', () => {
    const mapping = parse(handlers.get_mapping({ consumer: 'franco' }));
    expect(mapping.consumer).toBe('franco');
    expect(mapping.classes['state-review-soft'].properties['border-color']).toBe('--rdk-tone-info-border-quiet');
    expect(parse(handlers.get_mapping({ consumer: 'nope' })).error).toMatch(/no mapping/);
  });

  /*
   * check_plan used to answer ok:true, primaryActions:0, blocks:0 on real JSX it could not measure.
   * The contract now: a snippet is linted, the plan must be declared.
   */
  it('refuses to bless a snippet it cannot measure', () => {
    const out = parse(
      handlers.check_plan({
        pattern: 'list-detail',
        code: `<header className="flex items-center justify-between"><h1>Commesse</h1><button>Nuovo</button></header>
               <table><tbody><tr><td>Via Roma 4</td></tr></tbody></table>`,
      }),
    );
    expect(out.ok).toBe(false);
    expect(out.structural).toBe(false);
    expect(out.errors.join(' ')).toContain('cannot measure the plan from a code snippet');
  });

  it('checks a declared plan for real', () => {
    const out = parse(
      handlers.check_plan({
        pattern: 'list-detail',
        sections: [
          { family: 'page-header', name: 'Commesse' },
          { family: 'data-table', name: 'Elenco commesse', spacingAbove: 400 },
        ],
      }),
    );
    expect(out.structural).toBe(true);
    expect(out.ok).toBe(true);
    expect(out.measured.blocks).toBe(2);
  });

  it('warns when a destructive menu item is not last', () => {
    const out = parse(
      handlers.check_plan({
        pattern: 'list-detail',
        sections: [{ family: 'page-header', name: 'Commesse' }],
        code: `<Menu><MenuItem>Modifica</MenuItem><MenuItem tone="danger">Elimina</MenuItem><MenuItem>Esporta</MenuItem></Menu>`,
      }),
    );
    expect(out.warnings.join(' ')).toContain('destructive comes last');
  });

  it('warns when a form mixes label capitalisation', () => {
    const out = parse(
      handlers.check_plan({
        pattern: 'list-detail',
        sections: [{ family: 'page-header', name: 'Commesse' }],
        code: `<Label>Cliente</Label><Label>data di inizio</Label>`,
      }),
    );
    expect(out.warnings.join(' ')).toContain('labels mix capitalisation');
  });

  /*
   * A consumer planning a list page must see what cannot be built today without auditing 94 families.
   */
  it('names every slot, its family status, and what blocks the page', () => {
    const out = parse(handlers.plan_page({ intent: 'a list detail page of invoices' }));
    expect(Array.isArray(out.slots)).toBe(true);
    expect(out.slots.length).toBeGreaterThan(2);
    for (const slot of out.slots) {
      expect(typeof slot.slot).toBe('string');
      expect(Array.isArray(slot.families)).toBe(true);
      expect(typeof slot.blocked).toBe('boolean');
      for (const family of slot.families) {
        expect(['built', 'tested']).toContain(family.status);
      }
    }
    // The blocked list is exactly the blocked slots, and it decides whether the page is buildable.
    expect(out.blocked).toEqual(out.slots.filter((slot: { blocked: boolean }) => slot.blocked).map((slot: { slot: string }) => slot.slot));
    expect(out.buildable).toBe(out.blocked.length === 0);
    for (const slot of out.slots.filter((entry: { blocked: boolean }) => entry.blocked)) {
      expect(slot.reason).toMatch(/no family/);
    }
  });

  it('does not block Page.Header on a dashboard: built families without vars still fill their slot', () => {
    const page = parse(handlers.get_family({ id: 'page' }));
    expect(page.status).toBe('built');
    expect(page.variables).toEqual([]);
    expect(page.parts).toContain('Header');

    const out = parse(handlers.plan_page({ intent: 'a dashboard to monitor deploys and act on failures' }));
    const header = out.slots.find((slot: { slot: string }) => slot.slot === 'Page.Header');
    expect(header, 'dashboard has a Page.Header slot').toBeDefined();
    expect(header.families.map((family: { id: string }) => family.id)).toContain('page');
    expect(header.blocked).toBe(false);
    expect(out.blocked).not.toContain('Page.Header');
  });

  it('never emits the retired planned/styled statuses', () => {
    const out = parse(handlers.list_families());
    const statuses = new Set(out.families.map((family: { status: string }) => family.status));
    expect(statuses).toEqual(new Set(['built', 'tested']));
    expect(out.families.some((family: { status: string }) => ['planned', 'styled'].includes(family.status))).toBe(false);
  });

  /* The migration rule is "a slot migrates when its status flips" — this is the tool that says which did. */
  it('diffs the inventory against a released version', () => {
    const out = parse(handlers.diff_families({ from_version: '0.1.0' }));
    expect(out.from_version).toBe('0.1.0');
    expect(out.summary.statuses).toBeGreaterThan(0);
    const flipped = out.statusChanged.map((entry: { id: string }) => entry.id);
    // canvas-node and spinner shipped after 0.1.0 and both declare their variables now.
    expect(flipped).toContain('canvas-node');
    expect(flipped).toContain('spinner');
    // Families added since the snapshot — this is the list that grows as the system does.
    expect(out.added.map((entry: { id: string }) => entry.id)).toContain('theme-toggle');
    expect(out.removed).toEqual([]);
  });

  it('picks the newest snapshot and diffs the running registry against it as unchanged', () => {
    const versions = listInventoryVersions();
    const latest = latestInventory();
    expect(latest?.version).toBe(versions[versions.length - 1]);
    expect(latest?.version).toBe('0.36.0');
    expect(latest?.families.every((family) => ['built', 'tested'].includes(family.status))).toBe(true);

    const out = parse(handlers.diff_families({ from_version: latest!.version }));
    expect(out.summary).toEqual({ statuses: 0, added: 0, removed: 0, parts: 0 });
  });

  it('reports an unknown version instead of guessing', () => {
    const out = parse(handlers.diff_families({ from_version: '9.9.9' }));
    expect(out.error).toMatch(/no snapshot/);
    expect(out.available.length).toBeGreaterThan(0);
  });

  /* migrate_html maps elements; this maps the classes the migration actually carries. */
  it('migrates class strings into imports, substitutions and leftovers', () => {
    const out = parse(
      handlers.migrate_classes({
        code: `<button className="bg-canvas text-ink border-line rounded-button px-4">Nuovo</button>`,
      }),
    );
    expect(out.consumer).toBe('franco');
    expect(out.substitutions['bg-canvas']).toEqual({ 'background-color': '--rdk-color-bg-canvas' });
    expect(out.substitutions['text-ink']).toEqual({ color: '--rdk-color-fg-default' });
    expect(out.imports.map((entry: { package: string }) => entry.package)).toContain(
      '@patricktabar/redrick-react/button',
    );
    // px-4 is a neutral utility, not a leftover
    expect(out.unmapped).toEqual([]);
  });

  it('lists the classes it cannot map, separately', () => {
    const out = parse(handlers.migrate_classes({ code: `<div className="bg-brand-500 bg-canvas">x</div>` }));
    expect(out.unmapped).toEqual(['bg-brand-500']);
    expect(out.substitutions['bg-canvas']).toBeDefined();
  });

  it('catalogues every exported family, devtools included', () => {
    const ids = listFamilies().map((family) => family.id);
    expect(ids).toContain('tabs-nav');
    expect(ids).toContain('devtools');
    for (const id of ['tabs-nav', 'devtools']) {
      const family = parse(handlers.get_family({ id }));
      expect(family.id).toBe(id);
      const docs = parse(handlers.get_docs({ id }));
      expect(docs.error).toBeUndefined();
      expect(docs.mdx.length).toBeGreaterThan(100);
    }
  });

  it('has a docs page for every family', () => {
    const missing = listFamilies()
      .filter((family) => docsFor(family.id) === null)
      .map((family) => family.id);
    expect(missing).toEqual([]);
  });

describe('the colour rule', () => {
  const run = (code: string) => parse(handlers.check_snippet({ code }));

  it('does not mistake an issue reference for a colour', () => {
    const out = run(`
      /** Fixed in (#1014) and again in #859. */
      const sent = true; // see #1069
    `);
    expect(out.errors).toEqual([]);
  });

  it('does not read a hex described in a comment', () => {
    const out = run(`// the old value was #faf8f4, retired\nconst x = 1;`);
    expect(out.errors).toEqual([]);
  });

  it('still fails a hex where a colour is painted', () => {
    for (const code of [
      `const x = <div className="bg-[#fff]" />;`,
      `const s = { background: '#faf8f4' };`,
      `const x = <svg fill="#abc" />;`,
      `const x = <div style={{ color: '#f00' }} />;`,
    ]) {
      expect(run(code).errors.join(' ')).toContain('literal colour');
    }
  });

  it('lets an all-digit short literal stand when nothing says it is a colour', () => {
    // The documented loosening: indistinguishable from an issue reference.
    expect(run(`const TINT = "#000";`).errors).toEqual([]);
    // …while the six-digit spelling stays the way to write it.
    expect(run(`const TINT = "#000000";`).errors.join(' ')).toContain('literal colour');
  });

  it('warns about manifest colours instead of failing them', () => {
    const out = run(`export const metadata = { themeColor: '#b3232d', background_color: '#fff' };`);
    expect(out.errors).toEqual([]);
    expect(out.warnings.join(' ')).toContain('manifest colour');
  });

  it('warns about rgb() and hsl(), because a shadow may spell them', () => {
    const out = run(`const shadow = '0 1px 2px rgba(0,0,0,.08)';`);
    expect(out.errors).toEqual([]);
    expect(out.warnings.join(' ')).toContain('rgba(0,0,0,.08)');
  });

  it('does not eat a URL while stripping comments', () => {
    const out = run(`const url = 'https://example.com/a#b';`);
    expect(out.errors).toEqual([]);
  });
});
});
