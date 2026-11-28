import { generateTheme } from '@patricktabar/redrick-themes';
import {
  docsFor,
  findFamily,
  findPreset,
  importSpecifier,
  listFamilies,
  loadPresets,
  presetTokens,
  tokensFor,
} from './data.ts';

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
  list_presets() {
    const manifest = loadPresets();
    return asText({
      count: manifest.variants.length,
      families: manifest.families.map((family) => ({
        id: family.id,
        name: family.name,
        palette: family.palette,
        variants: Object.values(family.defaults),
      })),
    });
  },

  get_preset(args: { id: string }) {
    const variant = findPreset(args.id);
    if (!variant) return asText({ error: `unknown preset "${args.id}"` });
    return asText({
      ...variant,
      selector: `[data-rdk-theme="${variant.id}"]`,
      tokens: presetTokens(variant.id),
    });
  },

  /**
   * Reviews a snippet against the published surface instead of guessing: unknown families, imports
   * from the behaviour library, unexported parts and literal colours are exactly the mistakes an
   * agent makes when it writes from memory.
   */
  check_snippet(args: { code: string }) {
    const code = args.code ?? '';
    const errors: string[] = [];
    const warnings: string[] = [];

    const aliases: Record<string, string[]> = {
      toast: ['ToastQueue', 'ToastContent'],
      'file-trigger': ['DropZone'],
      checkbox: ['CheckboxGroup'],
      radio: ['RadioGroup'],
      'tag-group': ['TagGroup'],
    };
    for (const match of code.matchAll(/import\s*\{([^}]+)\}\s*from '@patricktabar\/redrick-react\/([a-z0-9-]+)'/g)) {
      const names = match[1]!
        .split(',')
        .map((part) =>
          part
            .trim()
            .split(/\s+as\s+/)[0]!
            .trim(),
        )
        .filter(Boolean);
      const id = match[2]!;
      const family = findFamily(id);
      if (!family) {
        errors.push(`unknown family "redrick-react/${id}" — call list_families`);
        continue;
      }
      const allowed = new Set([
        family.name,
        ...family.parts.map((part) => `${family.name}${part}`),
        ...(aliases[id] ?? []),
      ]);
      for (const name of names) {
        if (name.startsWith('type ')) continue;
        if (!allowed.has(name)) {
          errors.push(`${name} is not exported by ${family.name}; exported: ${[...allowed].join(', ')}`);
        }
      }
    }

    if (/from 'react-aria-components'/.test(code)) {
      warnings.push('imports react-aria-components directly; import the Redrick family instead');
    }

    for (const match of code.matchAll(/<([A-Z][A-Za-z0-9]*)(\.[A-Z][A-Za-z0-9]*)?/g)) {
      const name = match[1]!;
      const part = match[2]?.slice(1);
      const family = listFamilies().find(
        (candidate) => candidate.name === name || candidate.id.replace(/-/g, '') === name.toLowerCase(),
      );
      if (!family) continue;
      if (part && !family.parts.includes(part)) {
        errors.push(`${name}.${part} is not a part of ${family.name}; parts are ${family.parts.join(', ')}`);
      }
    }

    for (const match of code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
      warnings.push(`literal colour ${match[0]}; use a --rdk-* token or a theme variable`);
    }
    if (/style=\{\{[^}]*color:/.test(code)) {
      warnings.push('inline colour style; prefer tone props or component variables');
    }

    return asText({ ok: errors.length === 0, errors, warnings });
  },
  get_token(args: { name: string }) {
    const name = args.name.startsWith('--') ? args.name : `--rdk-${args.name}`;
    const token = tokensFor().find((entry) => entry.name === name);
    return asText(token ?? { error: `unknown token "${name}" — call list_tokens with a prefix` });
  },

  get_docs(args: { id: string }) {
    const family = findFamily(args.id);
    if (!family) return asText({ error: `unknown family "${args.id}" — call list_families` });
    const mdx = docsFor(family.id);
    return mdx ? asText({ id: family.id, mdx }) : asText({ error: `no docs page for ${family.id}` });
  },

  /** Audit-only variant of generate_theme: when the caller already has the colours, not the CSS. */
  audit_theme(args: { neutral?: string; accent?: string; scheme?: 'light' | 'dark' } = {}) {
    if (!args.neutral || !args.accent) {
      return asText({ error: 'neutral and accent are required, e.g. "#71717a" and "#4f46e5"' });
    }
    try {
      const theme = generateTheme({
        id: 'audit',
        name: 'Audit',
        scheme: args.scheme ?? 'light',
        palette: { neutral: args.neutral, accent: args.accent },
      });
      return asText({ ok: theme.audit.ok, failures: theme.audit.failures, pairs: theme.audit.pairs });
    } catch (error) {
      return asText({ error: (error as Error).message });
    }
  },
};

export type ToolName = keyof typeof handlers;
