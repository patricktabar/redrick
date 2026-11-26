import { generateTheme } from '@patricktabar/redrick-themes';
import { findFamily, importSpecifier, listFamilies, tokensFor } from './data.ts';

export interface ToolResult {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

const asText = (value: unknown): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
});

/** Tool handlers, kept free of transport so they can be unit-tested directly. */
export const handlers = {
  list_families(args: { tier?: string; status?: string } = {}) {
    const rows = listFamilies()
      .filter((f) => (args.tier ? f.tier === args.tier : true))
      .filter((f) => (args.status ? f.status === args.status : true))
      .map((f) => ({
        id: f.id,
        name: f.name,
        tier: f.tier,
        status: f.status,
        parts: f.parts,
        import: importSpecifier(f).package,
      }));
    return asText({ count: rows.length, families: rows });
  },

  get_family(args: { id?: string } = {}) {
    if (!args.id) return asText({ error: 'id is required' });
    const family = findFamily(args.id);
    if (!family) return asText({ error: `unknown family: ${args.id}` });
    return asText({
      id: family.id,
      name: family.name,
      tier: family.tier,
      status: family.status,
      parts: family.parts,
      rac: family.rac,
      axes: family.axes,
      variables: family.vars,
      import: importSpecifier(family),
    });
  },

  list_tokens(args: { prefix?: string } = {}) {
    const rows = tokensFor(args.prefix);
    return asText({ count: rows.length, tokens: rows });
  },

  generate_theme(args: { neutral?: string; accent?: string; scheme?: 'light' | 'dark' } = {}) {
    if (!args.neutral || !args.accent) {
      return asText({ error: 'neutral and accent are required, e.g. "#71717a" and "#4f46e5"' });
    }
    try {
      const theme = generateTheme({
        id: 'custom',
        name: 'Custom theme',
        scheme: args.scheme ?? 'light',
        palette: { neutral: args.neutral, accent: args.accent },
      });
      return asText({ ok: theme.audit.ok, failures: theme.audit.failures, css: theme.css });
    } catch (error) {
      return asText({ error: (error as Error).message });
    }
  },
};

export type ToolName = keyof typeof handlers;
