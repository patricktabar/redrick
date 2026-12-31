import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { handlers } from './tools.ts';
import { loadDocument } from './data.ts';

const text = (result: { content: { type: 'text'; text: string }[] }) => result.content[0]?.text ?? '';

/**
 * Builds the server without a transport, so the same instance is used for stdio and for tests.
 * Tool descriptions are written for an agent: what the tool answers, not how it is implemented.
 */
export function createServer() {
  const server = new McpServer(
    { name: 'redrick', version: '0.1.0' },
    {
      instructions:
        'Redrick design system. Before writing or reviewing any Redrick code, read the two handbook documents: AGENTS.md — how to write code with Redrick (install, imports, rules, inventory) — with get_agents_md (or the redrick://AGENTS.md resource), and DESIGN.md — tokens, type roles, radii, spacing and component recipes — with get_design_md (or redrick://DESIGN.md). Then use list_families/get_family/get_docs for components, list_tokens/get_token for exact values, and check_snippet before returning code.',
    },
  );

  server.registerTool(
    'list_families',
    {
      title: 'List Redrick component families',
      description:
        'Lists the component families this design system ships with their tier, status, parts, search aliases and import specifier. Status is what the family is: built (exports parts) or tested (has tests); documented CSS variables are reported separately by get_family. Filter by tier (A-D) or status (built | tested).',
      inputSchema: { tier: z.string().optional(), status: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.list_families(args)) }] }),
  );

  server.registerTool(
    'diff_families',
    {
      title: 'What changed since a release',
      description:
        'Compares the running inventory with the one a released version shipped: families whose status flipped, families added or removed, and parts added or removed. The migration rule is "a slot migrates when its status flips" — this is how you learn which ones did without re-reading 94 families.',
      inputSchema: { from_version: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.diff_families(args)) }] }),
  );

  server.registerTool(
    'get_family',
    {
      title: 'Describe one component family',
      description:
        'Returns the parts, React Aria exports, styling axes, documented CSS variables, aliases, a whenToUse line (when this family instead of a neighbour) and import paths for one family id (e.g. "button", "date-picker"). Unknown ids return didYouMean suggestions.',
      inputSchema: { id: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_family(args)) }] }),
  );

  server.registerTool(
    'list_tokens',
    {
      title: 'List design tokens',
      description:
        'Lists CSS custom properties from the built token sheet with their values. Pass a prefix such as "color", "space", "font" or "tone-accent" to narrow the result.',
      inputSchema: { prefix: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.list_tokens(args)) }] }),
  );

  server.registerTool(
    'generate_theme',
    {
      title: 'Generate a theme from two brand colours',
      description:
        'Builds OKLCH ramps for every tone from a neutral and an accent colour, audits text contrast, and returns a CSS block scoped to [data-rdk-theme].',
      inputSchema: { neutral: z.string(), accent: z.string(), scheme: z.enum(['light', 'dark']).optional(), neutralChroma: z.number().min(0).max(1).optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.generate_theme(args)) }] }),
  );

  server.registerTool(
    'list_presets',
    {
      title: 'List shipped theme presets',
      description:
        'Lists every preset variant (28: 14 families in light and dark) with its seeds, so a theme can be named instead of invented.',
      inputSchema: {},
    },
    async () => ({ content: [{ type: 'text', text: text(handlers.list_presets()) }] }),
  );

  server.registerTool(
    'get_preset',
    {
      title: 'Read one preset',
      description:
        'Returns the DTCG tokens a preset overrides plus the CSS selector to apply it: [data-rdk-theme="<id>"] with data-rdk-scheme.',
      inputSchema: { id: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_preset(args)) }] }),
  );

  server.registerTool(
    'check_snippet',
    {
      title: 'Check a Redrick snippet',
      description:
        'Validates TSX against the published surface: unknown families, unexported parts, direct react-aria-components imports and literal colours. Returns errors and warnings; call it before returning code to a user.',
      inputSchema: { code: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.check_snippet(args)) }] }),
  );

  server.registerTool(
    'search_docs',
    {
      title: 'Search the documentation',
      description:
        'Searches every component page, guide and the parity analysis for a phrase and returns the matching sections with a snippet; family id, name and alias matches rank first. Use it before inventing an API: "focus ring", "busy button", "pinned column", "tabs navigation links".',
      inputSchema: { query: z.string(), limit: z.number().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.search_docs(args)) }] }),
  );

  server.registerTool(
    'list_guides',
    {
      title: 'List the cross-family guides',
      description:
        'Lists the guides that explain how families work together: forms, data tables, accessibility, theming, density and the rest.',
      inputSchema: {},
    },
    async () => ({ content: [{ type: 'text', text: text(handlers.list_guides()) }] }),
  );

  server.registerTool(
    'get_guide',
    {
      title: 'Read one guide',
      description:
        'Returns the MDX of one guide by id (e.g. "forms", "data-tables"). Guides carry the rules that span families; component pages carry the parts.',
      inputSchema: { id: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_guide(args)) }] }),
  );

  server.registerTool(
    'get_agents_md',
    {
      title: 'Read AGENTS.md — how to write code with Redrick',
      description:
        'Returns AGENTS.md: install, imports, the rules that are most often broken, and the full family inventory. Read it before writing or reviewing any Redrick code. Also available as the resource redrick://AGENTS.md.',
      inputSchema: {},
    },
    async () => ({ content: [{ type: 'text', text: text(handlers.get_agents_md()) }] }),
  );

  server.registerTool(
    'get_design_md',
    {
      title: 'Read DESIGN.md — Redrick design tokens',
      description:
        'Returns DESIGN.md: colours, type roles, radii, spacing and component recipes in the getdesign schema. Read it before choosing colours, type or spacing; use list_tokens/get_token for exact values. Also available as the resource redrick://DESIGN.md.',
      inputSchema: {},
    },
    async () => ({ content: [{ type: 'text', text: text(handlers.get_design_md()) }] }),
  );

  server.registerTool(
    'get_parity',
    {
      title: 'What other systems do that Redrick does not',
      description:
        'Returns the parity analysis: per family, the features other design systems document, whether Redrick has them, and the verdict. Pass a family to get one section ("dialog", "menu", "table"). Check it before promising a feature.',
      inputSchema: { family: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_parity(args)) }] }),
  );

  server.registerResource(
    'family',
    new ResourceTemplate('redrick://family/{id}', { list: undefined }),
    {
      title: 'Component family',
      description: 'Parts, axes, variables and import paths for one family.',
      mimeType: 'application/json',
    },
    async (uri, { id }) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: text(handlers.get_family({ id: String(id) })),
        },
      ],
    }),
  );

  server.registerResource(
    'preset',
    new ResourceTemplate('redrick://preset/{id}', { list: undefined }),
    {
      title: 'Theme preset',
      description: 'Overridden tokens and selector for one preset variant.',
      mimeType: 'application/json',
    },
    async (uri, { id }) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: text(handlers.get_preset({ id: String(id) })),
        },
      ],
    }),
  );

  server.registerResource(
    'tokens',
    new ResourceTemplate('redrick://tokens/{prefix}', { list: undefined }),
    {
      title: 'Token group',
      description: 'Built CSS custom properties for one prefix, e.g. color.',
      mimeType: 'application/json',
    },
    async (uri, { prefix }) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: text(handlers.list_tokens({ prefix: String(prefix) })),
        },
      ],
    }),
  );

  server.registerResource(
    'mappings',
    new ResourceTemplate('redrick://mappings/{consumer}', { list: undefined }),
    {
      title: 'Consumer class mapping',
      description:
        'Legacy semantic classes of one consumer app mapped to Redrick tokens, e.g. redrick://mappings/franco. Data, not prose: check_snippet reads the same file.',
      mimeType: 'application/json',
    },
    async (uri, { consumer }) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: text(handlers.get_mapping({ consumer: String(consumer) })),
        },
      ],
    }),
  );

  server.registerTool(
    'get_token',
    {
      title: 'Read one design token',
      description:
        'Returns the exact value of one CSS custom property, e.g. "color-bg-canvas" or "--rdk-space-400". Use it instead of guessing a variable name.',
      inputSchema: { name: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_token(args)) }] }),
  );

  server.registerTool(
    'get_docs',
    {
      title: "Read a family's documentation",
      description:
        'Returns the MDX page a family ships with: purpose, anatomy, usage, recipes and accessibility notes. Better than the parts list when the question is "how is this used". Unknown ids return didYouMean suggestions and guides (e.g. "devtools") still resolve.',
      inputSchema: { id: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_docs(args)) }] }),
  );

  server.registerTool(
    'plan_page',
    {
      title: 'Plan a page from its intent',
      description:
        'Turns "a page to watch deploys and act on failures" into a page archetype: the order of its blocks, the rhythm between them, the type roles, what to avoid, and a checklist. Every slot names the family that fills it and that family status, plus an explicit `blocked` list and `buildable`, so a page that cannot be finished today says so instead of looking ready. A match needs a curated keyword: the intent is matched against English keywords, so a non-English intent returns no match rather than a wrong one. Says so when nothing matches instead of guessing.',
      inputSchema: { intent: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.plan_page(args)) }] }),
  );

  server.registerTool(
    'list_patterns',
    {
      title: 'List page archetypes',
      description: 'The page shapes the system knows — dashboard, list and detail, settings, first run, auth, form page — with what each is for.',
      inputSchema: {},
    },
    async () => ({ content: [{ type: 'text', text: text(handlers.list_patterns()) }] }),
  );

  server.registerTool(
    'check_plan',
    {
      title: 'Check a page against its pattern',
      description:
        'Two halves. A snippet is LINTED: primary-action count, spacing off the ladder, literal colours, card-in-card, an unnamed table, a chart with no table alternative, more than one page title, a title role on a sentence, mono used for prose, a destructive menu item that is not last, mixed label capitalisation. A declared `sections` plan is CHECKED: order, stages, rhythm, blocked slots. Code alone cannot answer the structural half, so it returns `ok: false` with `structural: false` instead of a false green — pass sections for a pass.',
      inputSchema: {
        code: z.string().optional(),
        pattern: z.string().optional(),
        sections: z
          .array(z.object({ family: z.string().optional(), name: z.string().optional(), spacingAbove: z.union([z.number(), z.string()]).optional() }))
          .optional(),
      },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.check_plan(args)) }] }),
  );

  server.registerTool(
    'migrate_classes',
    {
      title: 'Migrate class strings to tokens',
      description:
        'The mechanical half of a migration: reads className strings, returns the imports to add (exact specifier per family), the class→token substitutions from the consumer mapping, and the classes it could not map, listed separately. Call migrate_html for element→family.',
      inputSchema: { code: z.string(), consumer: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.migrate_classes(args)) }] }),
  );

  server.registerTool(
    'migrate_html',
    {
      title: 'Map existing HTML onto Redrick families',
      description:
        'Reads an HTML fragment and says which family each element should become, which elements a family absorbs, and which have no equivalent. Use it before rewriting a page: the shapes are stable, the class names are not.',
      inputSchema: { html: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.migrate_html(args)) }] }),
  );

  server.registerTool(
    'audit_theme',
    {
      title: 'Audit two brand colours',
      description:
        'Runs the contrast engine on a neutral and an accent colour without returning CSS: every pair with its ratio and requirement.',
      inputSchema: { neutral: z.string(), accent: z.string(), scheme: z.enum(['light', 'dark']).optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.audit_theme(args)) }] }),
  );

  server.registerResource(
    'docs',
    new ResourceTemplate('redrick://docs/{id}', { list: undefined }),
    { title: 'Family documentation', description: 'The MDX page a family ships with.', mimeType: 'text/markdown' },
    async (uri, { id }) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: (() => {
            const result = JSON.parse(text(handlers.get_docs({ id: String(id) })));
            return result.mdx ?? result.error;
          })(),
        },
      ],
    }),
  );

  server.registerResource(
    'guide',
    new ResourceTemplate('redrick://guide/{id}', { list: undefined }),
    {
      title: 'Cross-family guide',
      description: 'A guide page as markdown, e.g. redrick://guide/parity.',
      mimeType: 'text/markdown',
    },
    async (uri, { id }) => {
      const result = JSON.parse(text(handlers.get_guide({ id: String(id) })));
      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text: result.mdx ?? result.error }],
      };
    },
  );

  server.registerResource(
    'parity',
    new ResourceTemplate('redrick://parity', { list: undefined }),
    {
      title: 'Parity analysis',
      description: 'What other design systems do that this one does not, per family.',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const result = JSON.parse(text(handlers.get_parity({})));
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: result.md ?? result.error }] };
    },
  );

  server.registerPrompt(
    'build_screen',
    {
      title: 'Build a screen with Redrick',
      description: 'Guides an agent through families, docs, tokens and the snippet check for one screen.',
      argsSchema: { goal: z.string() },
    },
    ({ goal }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Build this with Redrick: ${goal}\n\n0. get_agents_md and get_design_md first: AGENTS.md carries the rules and the inventory, DESIGN.md the tokens and recipes. 1. list_families to see what exists. 2. get_docs and get_family for every family you plan to use. 3. list_tokens before naming a variable. 4. check_snippet on the final TSX and fix every error before answering. Import from @patricktabar/redrick-react/<family> and the tokens stylesheet first.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    'audit_palette',
    {
      title: 'Audit a brand palette',
      description: "Checks two brand colours against Redrick's contrast contract before a theme is written.",
      argsSchema: { neutral: z.string(), accent: z.string(), scheme: z.string().optional() },
    },
    ({ neutral, accent, scheme }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Audit neutral ${neutral} and accent ${accent} (${scheme ?? 'light'}) with audit_theme. If any pair fails, say which and by how much, and call generate_theme only once the seeds pass.`,
          },
        },
      ],
    }),
  );

  /*
   * The two documents, as resources. An agent with this server does not need the files on disk — and the
   * files it would find could be a version behind the packages it is actually using.
   */
  server.registerResource(
    'AGENTS.md',
    'redrick://AGENTS.md',
    {
      title: 'How to write code with Redrick',
      description: 'Install, imports, the rules that are most often broken, and the full family inventory.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: loadDocument('AGENTS.md') }] }),
  );

  server.registerResource(
    'DESIGN.md',
    'redrick://DESIGN.md',
    {
      title: 'Redrick design tokens',
      description: 'Colours, type roles, radii, spacing and component recipes in the getdesign schema.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: loadDocument('DESIGN.md') }] }),
  );

  return server;
}
