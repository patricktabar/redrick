import { generateTheme } from '@patricktabar/redrick-themes';
import {
  docsFor,
  findFamily,
  guideFor,
  loadDocument,
  notYetFor,
  listGuides,
  loadDocsIndex,
  loadPatterns,
  loadSources,
  parityFor,
  suggestFamilies,
  findPreset,
  importSpecifier,
  listFamilies,
  currentVersion,
  listInventoryVersions,
  listMappingConsumers,
  loadInventory,
  loadMapping,
  loadPresets,
  presetTokens,
  tokensFor,
} from './data.ts';

export interface ToolResult {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

/*
 * A hex literal is a colour when it cannot be an issue reference.
 *
 * `#[0-9a-fA-F]{3,8}` matched `(#1014)` in a doc comment as readily as `#faf8f4` in a stylesheet, and franco's tree
 * produced 279 matches of which 276 were ticket numbers — the gate could not be run on a whole file without failing on
 * its own comments. The rule is now about shape and context, in this order:
 *
 *   · comments are stripped first: a hex described in a comment is not painted
 *   · 6 and 8 digits are always a colour ("#faf8f4", "#faf8f4ff")
 *   · 3 and 4 digits are a colour only if they carry a letter ("#fff") or sit in a colour context
 *   · manifest metadata cannot be a custom property, so it is a warning, not an error
 *   · rgb()/hsl() are warned about, not failed: a shadow legitimately spells rgb(0 0 0 / .08)
 */
const COLOUR_CONTEXT = /(className\s*=\s*['"`][^'"`]*|style\s*=\s*\{\{[^}]*|fill\s*=\s*['"][^'"]*|stroke\s*=\s*['"][^'"]*|color\s*:|background\s*:)\s*$/;
const MANIFEST_KEYS = /(themeColor|background_color|theme_color|msapplication-TileColor)/;

/** Comments out of the way, without eating the `//` of a URL. */
const stripComments = (code: string): string =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/[^\n]*/g, (line, lead: string) => lead + ' '.repeat(line.length - lead.length));

/** The colour literals in a snippet, as errors and as warnings, by the rule above. */
export function findColourLiterals(code: string): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const clean = stripComments(code);

  for (const match of clean.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const digits = match[0].slice(1);
    const index = match.index ?? 0;
    const before = clean.slice(Math.max(0, index - 80), index);
    const after = clean.slice(index + match[0].length, index + match[0].length + 80);

    if (MANIFEST_KEYS.test(clean.slice(Math.max(0, index - 40), index))) {
      warnings.push(`manifest colour ${match[0]} — a manifest cannot reference a custom property; keep it in step by hand`);
      continue;
    }
    if (digits.length === 6 || digits.length === 8) {
      errors.push(`literal colour ${match[0]} — a theme cannot repaint it`);
      continue;
    }
    const carriesLetter = /[a-f]/i.test(digits);
    const insideBrackets = /\[[^\]]*$/.test(before) && /^[^\]]*\]/.test(after);
    if (!carriesLetter && !insideBrackets && !COLOUR_CONTEXT.test(before)) continue;
    errors.push(`literal colour ${match[0]} — a theme cannot repaint it`);
  }

  for (const match of clean.matchAll(/\b(rgba?|hsla?)\([^)]*\)/g)) {
    warnings.push(
      `colour ${match[0]} written without a token — a shadow may spell this legitimately; a surface may not`,
    );
  }

  return { errors, warnings };
}

const asText = (value: unknown): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
});

/**
 * A class is not always a name to look up; some are a *shape* that says what they are.
 *
 * `border-[color:var(--rdk-color-border-subtle)]` is the form the brief prescribes — an arbitrary value holding a
 * token — and the old check warned about it because it was not in the consumer's name list. A gate that flags the
 * correct code teaches people to ignore the gate.
 */
const ARBITRARY_TOKEN = /^[a-z-]+-\[(?:[a-z-]+:)?var\((--rdk-[a-z0-9-]+)\)\]$/;

/**
 * `group-focus-within:block` — the variant is a prefix, not part of the utility.
 *
 * The colon inside an arbitrary value is a different animal: `border-[color:var(--rdk-x)]` is one utility whose
 * value happens to be typed. Splitting on every colon turned it into `var(--rdk-x)]`, which then matched nothing —
 * the class fell through to "unmapped", which is the bug this whole rule exists to stop.
 */
const stripVariants = (cls: string): string => {
  const bracket = cls.indexOf('[');
  const head = bracket === -1 ? cls : cls.slice(0, bracket);
  const tail = bracket === -1 ? '' : cls.slice(bracket);
  return `${head.split(':').pop() ?? head}${tail}`;
};

/**
 * Structural utilities. They carry no design decision: whether a box shrinks is layout, and Redrick has no opinion
 * about a consumer's flex container. Deliberately narrow — `text-sm` and `gap-2` are design decisions, and must be
 * mapped.
 */
const LAYOUT_STEMS = new Set([
  'flex', 'grid', 'block', 'inline', 'hidden', 'contents',
  'shrink', 'grow', 'basis', 'order',
  'absolute', 'relative', 'fixed', 'sticky', 'static',
  'top', 'right', 'bottom', 'left', 'inset', 'z',
  'overflow', 'truncate', 'whitespace', 'break',
  'items', 'justify', 'content', 'self', 'place',
  'col', 'row', 'aspect', 'object',
  'pointer-events', 'select-none', 'sr-only',
  'min-w', 'max-w', 'min-h', 'max-h', 'w', 'h',
  'space-x', 'space-y', 'divide',
]);

const isLayoutUtility = (cls: string): boolean => {
  const utility = stripVariants(cls);
  const stem = utility.split('-')[0] ?? utility;
  return LAYOUT_STEMS.has(utility) || LAYOUT_STEMS.has(stem);
};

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
        aliases: f.aliases,
        import: importSpecifier(f).package,
      }));
    return asText({ count: rows.length, families: rows });
  },

  get_family(args: { id?: string } = {}) {
    if (!args.id) return asText({ error: 'id is required' });
    const family = findFamily(args.id);
    if (!family) {
      const didYouMean = suggestFamilies(args.id);
      return asText({ error: `unknown family: ${args.id}`, ...(didYouMean.length ? { didYouMean } : {}) });
    }
    return asText({
      id: family.id,
      name: family.name,
      tier: family.tier,
      status: family.status,
      parts: family.parts,
      rac: family.rac,
      axes: family.axes,
      variables: family.vars,
      aliases: family.aliases,
      whenToUse: family.whenToUse,
      import: importSpecifier(family),
      docsPage: docsFor(family.id) !== null,
      notYet: notYetFor(family.id),
    });
  },

  list_tokens(args: { prefix?: string } = {}) {
    const rows = tokensFor(args.prefix);
    return asText({ count: rows.length, tokens: rows });
  },

  generate_theme(
    args: { neutral?: string; accent?: string; scheme?: 'light' | 'dark'; neutralChroma?: number } = {},
  ) {
    if (!args.neutral || !args.accent) {
      return asText({ error: 'neutral and accent are required, e.g. "#71717a" and "#4f46e5"' });
    }
    try {
      const theme = generateTheme({
        id: 'custom',
        name: 'Custom theme',
        scheme: args.scheme ?? 'light',
        palette: { neutral: args.neutral, accent: args.accent },
        ...(args.neutralChroma === undefined ? {} : { neutralChroma: args.neutralChroma }),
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
    const family = loadPresets().families.find((entry) => entry.id === variant.family);
    return asText({
      ...variant,
      ...(family?.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
      selector: `[data-rdk-theme="${variant.id}"]`,
      tokens: presetTokens(variant.id),
    });
  },

  /**
   * Reviews a snippet against the published surface instead of guessing: unknown families, imports
   * from the behaviour library, unexported parts and literal colours are exactly the mistakes an
   * agent makes when it writes from memory.
   */
  /**
   * What changed between a released version and this one. The migration rule is "a slot migrates when its
   * status flips", and until now the only way to learn what flipped was to re-read 94 families by hand.
   */
  diff_families(args: { from_version?: string } = {}) {
    const version = (args.from_version ?? '').trim();
    const available = listInventoryVersions();
    if (!version) {
      return asText({ error: 'from_version is required, e.g. "0.1.0"', available });
    }
    const snapshot = loadInventory(version);
    if (!snapshot) {
      return asText({ error: `no snapshot for "${version}"`, available });
    }

    const before = new Map(snapshot.families.map((family) => [family.id, family]));
    const after = new Map(listFamilies().map((family) => [family.id, family]));

    const statusChanged = [...after.entries()]
      .filter(([id, family]) => before.has(id) && before.get(id)!.status !== family.status)
      .map(([id, family]) => ({ id, name: family.name, from: before.get(id)!.status, to: family.status }));

    const added = [...after.keys()].filter((id) => !before.has(id)).map((id) => ({ id, name: after.get(id)!.name }));
    const removed = [...before.keys()].filter((id) => !after.has(id)).map((id) => ({ id, name: before.get(id)!.name }));

    const partsChanged = [...after.entries()]
      .filter(([id]) => before.has(id))
      .map(([id, family]) => {
        const old = new Set(before.get(id)!.parts);
        const now = new Set(family.parts);
        const addedParts = family.parts.filter((part) => !old.has(part));
        const removedParts = [...old].filter((part) => !now.has(part));
        return addedParts.length || removedParts.length
          ? { id, name: family.name, added: addedParts, removed: removedParts }
          : null;
      })
      .filter(Boolean);

    return asText({
      from_version: snapshot.version,
      to_version: currentVersion(),
      statusChanged,
      added,
      removed,
      partsChanged,
      summary: {
        statuses: statusChanged.length,
        added: added.length,
        removed: removed.length,
        parts: partsChanged.length,
      },
    });
  },

  /** The mapping as a resource: the same data check_snippet reads, served whole. */
  get_mapping(args: { consumer: string }) {
    const mapping = loadMapping(args.consumer);
    if (!mapping) {
      return asText({ error: `no mapping for "${args.consumer}"`, known: listMappingConsumers() });
    }
    return asText(mapping);
  },

  check_snippet(args: { code: string; consumer?: string }) {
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

    /*
     * The most common failure this tool used to be silent about: an agent invents the package name —
     * `@redrick/ui`, `@patricktabar/redrick` — and every check passes, because the import never matched
     * the pattern for a real family. A specifier that calls itself redrick and is not one of ours is an
     * error, not a warning.
     */
    {
      const shipped = /^@patricktabar\/redrick-[a-z-]+(\/[^'"]*)?$/;
      for (const match of code.matchAll(/from\s+'([^']+)'/g)) {
        const specifier = match[1]!;
        if (specifier.startsWith('.') || shipped.test(specifier)) continue;
        if (/redrick|rdk/i.test(specifier)) {
          errors.push(`"${specifier}" is not a package Redrick ships — components come from @patricktabar/redrick-react/<family>`);
          continue;
        }
        // A component name that belongs to us, imported from somewhere else, is the same mistake wearing
        // a plausible package name.
        const importNames = /import\s*\{([^}]+)\}/.exec(code)?.[1] ?? '';
        const borrowed = importNames
          .split(',')
          .map((name) => name.trim().split(/\s+as\s+/)[0]!.trim())
          .find((name) => listFamilies().some((family) => family.name === name));
        if (borrowed) {
          const family = listFamilies().find((candidate) => candidate.name === borrowed)!;
          warnings.push(`${borrowed} comes from "${specifier}"; Redrick exports it from @patricktabar/redrick-react/${family.id}`);
        }
      }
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

    const known = new Set(tokensFor().map((entry) => entry.name));
    const seen = new Set<string>();
    for (const match of code.matchAll(/var\((--rdk-[a-z0-9-]+)/g)) {
      const name = match[1]!;
      if (seen.has(name)) continue;
      seen.add(name);
      if (known.has(name)) continue;
      // Suggest the closest name by edit distance, with a nudge towards the same token group:
      // a typo inside --rdk-color-* should offer another colour, not a spacing token.
      const segments = name.split('-');
      const group = segments.slice(0, 3).join('-');
      const distance = (a: string, b: string) => {
        const row = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i += 1) {
          let prev = row[0]!;
          row[0] = i;
          for (let j = 1; j <= b.length; j += 1) {
            const temp = row[j]!;
            row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = temp;
          }
        }
        return row[b.length]!;
      };
      const pool = [...known].filter((candidate) => candidate.startsWith(group));
      const near = (pool.length >= 2 ? pool : [...known])
        .map((candidate) => ({ candidate, d: distance(name, candidate) }))
        .sort((x, y) => x.d - y.d)
        .slice(0, 2)
        .map((entry) => entry.candidate);
      warnings.push(
        `unknown token ${name}${near.length ? `; did you mean ${near.join(', ')}?` : ' — call list_tokens'}`,
      );
    }

    {
      const colours = findColourLiterals(code);
      errors.push(...colours.errors);
      warnings.push(...colours.warnings);
    }
    if (/style=\{\{[^}]*color:/.test(code)) {
      warnings.push('inline colour style; prefer tone props or component variables');
    }

    /*
     * The migration surface is Tailwind class strings, not hex: `bg-canvas` carries a colour
     * decision, and before this the tool answered ok:true on it. The mapping is consumer data
     * (mappings/<consumer>.json), so a new consumer adds a file instead of forking the server.
     */
    const consumer = args.consumer ?? 'franco';
    const mapping = loadMapping(consumer);
    const classStrings = [...code.matchAll(/className\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)].map(
      (match) => match[1] ?? match[2] ?? match[3] ?? '',
    );
    const mapped: Record<string, Record<string, string>> = {};
    if (classStrings.length > 0) {
      if (!mapping) {
        warnings.push(
          `no mapping for consumer "${consumer}" (known: ${listMappingConsumers().join(', ') || 'none'}) — semantic classes were not checked`,
        );
      } else {
        const unmapped = new Set<string>();
        const passthrough = mapping.passthrough ?? [];
        const tokenNames = new Set(tokensFor().map((token) => token.name));
        for (const cls of classStrings.flatMap((value) => value.split(/\s+/)).filter(Boolean)) {
          const entry = mapping.classes[cls];
          if (entry) {
            mapped[cls] = entry.properties ?? {};
            if (entry.note) warnings.push(`${cls}: ${entry.note}`);
            continue;
          }

          /**
           * An arbitrary value holding a token is a token reference, whatever it is called: resolve it and check
           * that the token exists. Correct code stops being reported as unmapped, and a typo in a token name — the
           * failure that actually matters — is reported instead.
           */
          const arbitrary = ARBITRARY_TOKEN.exec(stripVariants(cls));
          if (arbitrary) {
            const token = arbitrary[1] ?? '';
            // The scan above already reports a token it does not know, with suggestions; this only decides that
            // the class itself is a token reference and not an unmapped utility.
            mapped[cls] = { token: tokenNames.has(token) ? token : `${token} (unknown)` };
            continue;
          }

          // Layout is not a design decision, and a consumer's flex container is not our business.
          if (isLayoutUtility(cls)) continue;
          const neutral = passthrough.some((pattern) =>
            pattern.endsWith('-') || pattern.endsWith(':') ? cls.startsWith(pattern) : cls === pattern,
          );
          if (!neutral) unmapped.add(cls);
        }
        for (const cls of unmapped) {
          warnings.push(`unmapped class "${cls}" — no Redrick equivalent in the ${consumer} mapping; map it or use a --rdk-* token`);
        }
      }
    }

    return asText({
      ok: errors.length === 0,
      errors,
      warnings,
      ...(Object.keys(mapped).length > 0 ? { mapped } : {}),
    });
  },
  /**
   * Section-level search over the component pages, the guides and the parity analysis. The whole
   * corpus is a few hundred kilobytes, so it is scanned in memory: no index to go stale, and the
   * ranking is explainable (heading hits weigh more than body hits).
   */
  search_docs(args: { query?: string; limit?: number } = {}) {
    const query = (args.query ?? '').trim().toLowerCase();
    if (!query) return asText({ error: 'query is required, e.g. "focus ring" or "busy button"' });
    const limit = Math.min(Math.max(args.limit ?? 5, 1), 20);
    const terms = query.split(/\s+/).filter(Boolean);

    const familyHits = listFamilies()
      .map((family) => {
        const names = [family.id, family.name, ...family.aliases].map((name) => name.toLowerCase());
        let score = 0;
        for (const term of terms) {
          if (names.some((name) => name === term || name.split(/[^a-z0-9]+/).includes(term) || name.includes(term))) {
            score += 8;
          }
        }
        if (names.some((name) => name === query || name.includes(query))) score += 40;
        if (score === 0) return null;
        return {
          source: 'component' as const,
          id: family.id,
          title: family.name,
          heading: 'Family',
          score,
          snippet: family.whenToUse || family.aliases.join(', '),
        };
      })
      .filter((hit): hit is NonNullable<typeof hit> => hit !== null);

    const hits = [...loadDocsIndex()
      .map((section) => {
        const body = section.text.toLowerCase();
        const heading = section.heading.toLowerCase();
        let score = 0;
        for (const term of terms) {
          const inBody = body.split(term).length - 1;
          score += inBody + (heading.includes(term) ? 4 : 0);
        }
        if (score === 0) return null;
        const line =
          section.text
            .split('\n')
            .find((candidate) => terms.some((term) => candidate.toLowerCase().includes(term))) ?? '';
        return {
          source: section.source,
          id: section.id,
          title: section.title,
          heading: section.heading,
          score,
          snippet: line.replace(/\s+/g, ' ').trim().slice(0, 240),
        };
      })
      .filter((hit): hit is NonNullable<typeof hit> => hit !== null), ...familyHits]
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return asText({ query, count: hits.length, hits });
  },

  list_guides() {
    const guides = listGuides();
    return asText({ count: guides.length, guides });
  },

  get_guide(args: { id?: string } = {}) {
    if (!args.id) return asText({ error: 'id is required, e.g. "forms" or "data-tables"' });
    const mdx = guideFor(args.id);
    return mdx
      ? asText({ id: args.id, mdx })
      : asText({ error: `no guide "${args.id}" — call list_guides`, guides: listGuides().map((g) => g.id) });
  },

  /** The parity analysis, whole or per family section: what other systems do that we do not. */
  /** The two handbook documents, as tools: clients that only surface tools still get them. */
  get_agents_md() {
    return asText({ id: 'AGENTS.md', markdown: loadDocument('AGENTS.md') });
  },

  get_design_md() {
    return asText({ id: 'DESIGN.md', markdown: loadDocument('DESIGN.md') });
  },

  get_parity(args: { family?: string; scope?: string } = {}) {
    const md = parityFor();
    if (!md) return asText({ error: 'the parity analysis is not in this checkout (docs/analysis/component-parity.md)' });
    const key = (args.family ?? args.scope ?? '').trim().toLowerCase();
    if (!key) return asText({ md });
    const sections = md.split(/\n(?=#{2,3}\s)/);
    const headingOf = (section: string) =>
      (/^#{2,3}\s+(?:\d+\.\s*)?(.+)$/m.exec(section)?.[1] ?? '').toLowerCase();
    const match = sections.find((section) => headingOf(section).includes(key));
    return match
      ? asText({ family: key, md: match })
      : asText({ error: `no section for "${key}"`, sections: sections.filter((s) => s.startsWith('## ')).map((s) => s.split('\n')[0]) });
  },

  list_patterns() {
    const patterns = loadPatterns();
    return asText({
      count: patterns.length,
      patterns: patterns.map((pattern) => ({
        id: pattern.id,
        name: pattern.name,
        when: pattern.when,
        sections: pattern.sections.length,
        sources: pattern.sources,
      })),
    });
  },

  /**
   * The planning half. Given what the page is for, it returns the archetype that fits, the order of its
   * blocks, the rhythm and the type roles, what to avoid — and, when nothing fits, the closest three with
   * their scores rather than a confident wrong answer.
   */
  plan_page(args: { intent?: string } = {}) {
    const intent = (args.intent ?? '').trim();
    if (!intent) return asText({ error: 'intent is required, e.g. "a page to watch deploys and act on failures"' });

    // Words every page has: they match every pattern and route to none.
    const STOP = new Set(['the', 'and', 'for', 'with', 'page', 'pages', 'that', 'this', 'from', 'into', 'our', 'you', 'all', 'new', 'make', 'build', 'where', 'when', 'some', 'list', 'data']);
    const words = intent
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2 && !STOP.has(word));
    const patterns = loadPatterns();
    if (patterns.length === 0) return asText({ error: 'no patterns found — docs/patterns/ is not in this checkout' });

    const scored = patterns
      .map((pattern) => {
        const intentHits = pattern.intent.filter((keyword) => words.includes(keyword)).length;
        const bodyHits = words.filter((word) => pattern.body.toLowerCase().includes(word)).length;
        const nameWords = pattern.name.toLowerCase().split(/[^a-z0-9]+/);
        const nameHits = words.filter((word) => nameWords.includes(word)).length;
        // Curated routing words outrank prose: a domain term ("deploys") should beat a word that appears
        // in six pattern files only because every page has it.
        return { pattern, intentHits, nameHits, score: intentHits * 5 + nameHits * 3 + Math.min(bodyHits, 3) };
      })
      .sort((a, b) => b.score - a.score);

    const best = scored[0]!;
    const alternatives = scored.slice(1, 3).map((entry) => ({ id: entry.pattern.id, name: entry.pattern.name, score: entry.score }));

    if (best.score === 0) {
      return asText({
        intent,
        matched: null,
        alternatives,
        note: 'nothing matched — this is a composition the system does not have a pattern for. Build from Guides/Composition and add the pattern when it settles.',
      });
    }

    /*
     * A match needs a curated hit — an `intent:` keyword or the pattern's own name. Prose is shared by every
     * pattern (six mention "list", all of them mention "the page"), so a body-only score is noise that used
     * to declare a match: an Italian intent, which matches no English keyword, came back as a confident
     * archetype chosen by two incidental words. The intent lists are English; say so instead of guessing.
     */
    if (best.intentHits + best.nameHits === 0) {
      return asText({
        intent,
        matched: null,
        alternatives,
        note: `no pattern keyword matched — the intent words were: ${words.join(', ')}. Patterns are matched on English keywords, so a non-English intent returns no match rather than a wrong one.`,
      });
    }

    /*
     * Every slot, with the family that fills it and whether the slot has a family at all. A consumer
     * planning a page must see "no family exists for this slot yet" without auditing 94 families by
     * hand — a family's status (`built` / `tested`) never blocks a slot, and neither does `vars: []`.
     */
    const families = listFamilies();
    const slots = best.pattern.sections.map((section) => {
      const text = section.toLowerCase();
      const label = section.split('—')[0]!.trim();
      const matches = families.filter(
        (family) => text.includes(family.name.toLowerCase()) || text.includes(family.id),
      );
      const blocked = matches.length === 0;
      return {
        slot: label,
        families: matches.map((family) => ({ id: family.id, status: family.status })),
        blocked,
        reason: blocked ? 'no family exists for this slot yet' : undefined,
      };
    });
    const blocked = slots.filter((slot) => slot.blocked).map((slot) => slot.slot);

    return asText({
      intent,
      matched: { id: best.pattern.id, name: best.pattern.name, score: best.score },
      slots,
      blocked,
      buildable: blocked.length === 0,
      plan: {
        when: best.pattern.when,
        priority: best.pattern.priority,
        sections: best.pattern.sections,
        rhythm: best.pattern.rhythm,
        type: best.pattern.type,
        avoid: best.pattern.avoid,
      },
      checklist: best.pattern.checklist,
      sources: best.pattern.sources.map((id) => loadSources()[id] ?? { id, title: id, url: '' }),
      alternatives,
      next: 'call get_family for each family named in the sections, then check_snippet on the result',
    });
  },

  /**
   * The gate the patterns describe. Every rule here is one an archetype states in prose, reduced to the
   * part a machine can see in the code: how many primary actions there are, whether spacing came from the
   * ladder, whether a chart has a text alternative, whether a table has a name.
   *
   * It cannot see the rendered page, so it will not tell you a layout looks wrong. It can tell you when
   * the page contradicts its own pattern.
   */
  check_plan(args: { code?: string; pattern?: string; sections?: Array<{ family?: string; name?: string; spacingAbove?: number | string }> } = {}) {
    const code = args.code ?? '';
    const declared = args.sections ?? [];
    if (!code.trim() && declared.length === 0) {
      return asText({ error: 'pass either code (a snippet) or sections (the plan you intend to build)' });
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const LADDER = [0, 1, 2, 4, 6, 8, 12, 16, 24, 32, 48, 64];
    const TOKEN = (px: number) => `space-${([0, 25, 50, 100, 150, 200, 300, 400, 600, 800, 1200, 1600][LADDER.indexOf(px)] ?? '?')}`;

    // One primary action per screen is the rule every pattern repeats.
    const primaries = [...code.matchAll(/<(Button|Link|SplitButton)\b([^>]*)>/g)].filter(([, , attrs]) => {
      const emphasis = /emphasis\s*=\s*['"]([a-z]+)['"]/.exec(attrs ?? '')?.[1];
      return emphasis === undefined || emphasis === 'solid';
    });
    if (primaries.length > 2) errors.push(`${primaries.length} primary actions — a screen has one, two if one of them is a confirm/cancel pair`);
    else if (primaries.length === 2) warnings.push('two primary-weight actions; make sure one of them is the cancel of the other');

    // Spacing written by hand is the other thing the patterns forbid: the rhythm is a token, not a number.
    for (const match of code.matchAll(/\b(margin|padding|gap)[A-Za-z]*\s*:\s*['"]?(\d+)(px)?['"]?/g)) {
      const px = Number(match[2]);
      if (!LADDER.includes(px)) {
        const nearest = [...LADDER].sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0]!;
        warnings.push(`${match[0]} is off the space ladder; nearest is ${TOKEN(nearest)} (${nearest}px)`);
      }
    }

    {
      const colours = findColourLiterals(code);
      errors.push(...colours.errors);
      warnings.push(...colours.warnings);
    }

    if (/(<Tile\b[\s\S]{0,400}<Tile\b)|(className=['"][^'"]*\bcard\b[^'"]*['"][\s\S]{0,200}<div[^>]*className=['"][^'"]*\bcard\b)/.test(code)) {
      warnings.push('a card inside a card — the patterns put nesting at page → card → raised and no deeper');
    }

    for (const match of code.matchAll(/<DataTable\b([^>]*)>/g)) {
      if (!/aria-label|aria-labelledby/.test(match[1] ?? '')) errors.push('a DataTable without aria-label — the table needs a name');
    }

    /*
     * The type rules, reduced to what the markup shows: how many page titles there are, whether a title
     * role was given to a sentence, and whether mono was used for prose. The role table in the typography
     * guide is the argument; these are the three violations that are actually visible in code.
     */
    const pageTitles = [...code.matchAll(/size\s*=\s*['"](title-lg|display(?:-lg|-md|-sm)?)['"]/g)].length;
    if (pageTitles > 1) warnings.push(`${pageTitles} page-title roles — one per page; sections take title-sm or title-md`);

    for (const match of code.matchAll(/size\s*=\s*['"](title-lg|title-md|display(?:-lg|-md|-sm)?)['"][^>]*>([^<]{81,})</g)) {
      warnings.push(`a title role on ${match[2]!.trim().length} characters — that is a sentence; a title that runs three lines is a paragraph with a bigger size`);
      break;
    }

    for (const match of code.matchAll(/size\s*=\s*['"]code['"][^>]*>([^<]{30,})</g)) {
      const text = match[1]!.trim();
      if (/,|\s(and|the|because|when|which)\s/i.test(text)) {
        warnings.push('mono used for prose — "code" is for identifiers and values, not sentences');
        break;
      }
    }

    const charts = [...code.matchAll(/<(AreaChart|BarChart|LineChart|ScatterChart|ActivityRing)\b/g)].length;
    if (charts > 0 && !/ChartTable/.test(code)) {
      warnings.push(`${charts} chart(s) and no ChartTable — the same data as a table is the text alternative`);
    }

    /*
     * The structural half: a declared plan, checked against the archetype it names. Order is the part a
     * person gets wrong — a table above the metrics, history above the content — and it is the one thing
     * a snippet cannot show, because the snippet is already written.
     */
    const patterns = loadPatterns();
    const pattern = args.pattern ? patterns.find((entry) => entry.id === args.pattern) : undefined;
    if (declared.length > 0) {
      if (!pattern) errors.push(`unknown pattern "${args.pattern ?? ''}" — call list_patterns`);

      if (declared.length > 8) warnings.push(`${declared.length} blocks — a page with more than eight is two pages`);

      const first = declared[0]!;
      if (!/header|title/i.test(`${first.family ?? ''} ${first.name ?? ''}`)) {
        errors.push('the first block is not a page header — every archetype opens with identity and the primary action');
      }

      // Order: each declared block is scored against the archetype's own list, and a block that matches an
      // earlier stage than the block before it is out of order.
      let furthest = -1;
      for (const [index, block] of declared.entries()) {
        const label = `${block.family ?? ''} ${block.name ?? ''}`.toLowerCase();
        if (!label.trim()) continue;
        const stage = pattern
          ? pattern.sections.findIndex((section) => section.toLowerCase().split(/[^a-z]+/).some((word) => word.length > 3 && label.includes(word)))
          : -1;
        if (pattern && stage === -1) {
          warnings.push(`block ${index + 1} (${label.trim()}) is not one of the stages of "${pattern.name}" — it may belong to another archetype`);
          continue;
        }
        if (stage !== -1 && stage < furthest) {
          warnings.push(`block ${index + 1} (${label.trim()}) is out of order: ${pattern!.sections[stage]!.split('—')[0]!.trim()} comes before ${pattern!.sections[furthest]!.split('—')[0]!.trim()}`);
        }
        furthest = Math.max(furthest, stage);
      }

      for (const [index, block] of declared.entries()) {
        if (block.spacingAbove === undefined) continue;
        const px = typeof block.spacingAbove === 'string' ? parseInt(block.spacingAbove, 10) : block.spacingAbove;
        if (Number.isNaN(px)) continue;
        if (!LADDER.includes(px)) {
          const nearest = [...LADDER].sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0]!;
          warnings.push(`block ${index + 1} spacing ${px}px is off the ladder; nearest is ${TOKEN(nearest)} (${nearest}px)`);
        }
      }
    }

    /*
     * Two of the consumer's ratified composition rules survive a regex: destructive last in a menu, and one
     * capitalisation style across a form's labels. The symmetric field skeleton needs the tree, so it waits
     * for the parser rather than pretending here.
     */
    const menuItems = [...code.matchAll(/<MenuItem\b([^>]*)>([\s\S]*?)(?=<MenuItem\b|<\/Menu)/g)];
    const destructive = menuItems.filter(([, attrs]) => /destructive|danger/i.test(attrs ?? ''));
    if (destructive.length > 0) {
      const last = menuItems[menuItems.length - 1];
      if (last && !/destructive|danger/i.test(last[1] ?? '')) {
        warnings.push('a destructive item is not last in its menu — destructive comes last, after the safe actions');
      }
    }

    const labels = [...code.matchAll(/<Label[^>]*>([^<]{2,40})<\/Label>|label\s*=\s*['"]([^'"]{2,40})['"]/g)]
      .map((match) => (match[1] ?? match[2] ?? '').trim())
      .filter((label) => /[a-z]/i.test(label));
    if (labels.length > 1) {
      const styles = new Set(labels.map((label) => (/^[A-Z]/.test(label) ? 'upper' : 'lower')));
      if (styles.size > 1) {
        warnings.push(`labels mix capitalisation (${labels.slice(0, 3).join(', ')}…) — one form keeps one style`);
      }
    }

    /*
     * A gate that silently passes is worse than no gate. A snippet is already written: order, rhythm and
     * the blocked slots are not in it, so reporting `ok: true, blocks: 0` on raw JSX was a false green —
     * the exact failure this tool shipped with. The structural half needs the declared plan.
     */
    const structural = declared.length > 0;
    if (!structural) {
      errors.push(
        'cannot measure the plan from a code snippet: pass `sections` (family/name/spacingAbove per block) so order, rhythm and blocked slots can be checked. The snippet was only linted.',
      );
    }

    return asText({
      ok: errors.length === 0,
      pattern: pattern?.id ?? args.pattern ?? null,
      structural,
      errors,
      warnings,
      measured: { primaryActions: primaries.length, charts, blocks: declared.length },
    });
  },

  /**
   * Reads an existing HTML fragment and says which family each element should become. It is a mapping,
   * not a rewrite: the shapes are stable ("a button is a Button"), the classes are not, so what comes
   * back is a proposal per element plus the things a family cannot do.
   */
  /**
   * The mechanical half of a migration: class strings in, substitutions out. `migrate_html` maps elements to
   * families; this maps the semantic classes the migration actually carries, using the same consumer data
   * check_snippet reads. Mechanical output beats smart output — the caller applies the diff.
   */
  migrate_classes(args: { code?: string; consumer?: string } = {}) {
    const code = args.code ?? '';
    if (!code.trim()) return asText({ error: 'code is required — pass the .tsx or HTML fragment to migrate' });
    const consumer = args.consumer ?? 'franco';
    const mapping = loadMapping(consumer);
    if (!mapping) {
      return asText({ error: `no mapping for "${consumer}"`, known: listMappingConsumers() });
    }

    const classStrings = [...code.matchAll(/className\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)].map(
      (match) => match[1] ?? match[2] ?? match[3] ?? '',
    );

    const substitutions: Record<string, Record<string, string>> = {};
    const unmapped = new Set<string>();
    const passthrough = mapping.passthrough ?? [];
    for (const cls of classStrings.flatMap((value) => value.split(/\s+/)).filter(Boolean)) {
      const entry = mapping.classes[cls];
      if (entry) {
        substitutions[cls] = entry.properties ?? {};
        continue;
      }
      const neutral = passthrough.some((pattern) =>
        pattern.endsWith('-') || pattern.endsWith(':') ? cls.startsWith(pattern) : cls === pattern,
      );
      if (!neutral) unmapped.add(cls);
    }

    // Imports come from the same element table migrate_html uses, so the two tools cannot disagree.
    const elements = JSON.parse(handlers.migrate_html({ html: code }).content[0]!.text) as {
      mapped?: { family: string }[];
    };
    const imports = [
      ...new Map(
        (elements.mapped ?? [])
          .map((entry) => findFamily(entry.family))
          .filter((family): family is NonNullable<typeof family> => Boolean(family))
          .map((family) => [family.id, importSpecifier(family)]),
      ).values(),
    ];

    return asText({
      consumer,
      imports,
      substitutions,
      unmapped: [...unmapped],
      summary: {
        classes: Object.keys(substitutions).length,
        unmapped: unmapped.size,
        imports: imports.length,
      },
      next: 'apply the imports and the substitutions; for each unmapped class either add it to the mapping or replace it with a --rdk-* token',
    });
  },

  migrate_html(args: { html?: string } = {}) {
    const html = (args.html ?? '').trim();
    if (!html) return asText({ error: 'html is required — pass the fragment you want mapped' });

    type Rule = { family: string; parts: string[]; note: string };
    const bySignature = (tag: string, attrs: string): Rule | null => {
      const type = /type\s*=\s*['"]([a-z]+)['"]/i.exec(attrs)?.[1]?.toLowerCase();
      const role = /role\s*=\s*['"]([a-z]+)['"]/i.exec(attrs)?.[1]?.toLowerCase();
      if (role === 'dialog') return { family: 'Dialog', parts: ['Trigger', 'Overlay', 'Panel', 'Title'], note: 'focus trap, scroll lock and Escape stop being your code' };
      if (role === 'listbox') return { family: 'ListBox', parts: [], note: 'options become a collection, not children' };
      if (role === 'tablist') return { family: 'Tabs', parts: ['List', 'Tab', 'Panel'], note: 'arrow keys and aria wiring come with it' };
      switch (tag) {
        case 'button':
          return { family: 'Button', parts: ['Button'], note: 'onPress replaces onClick; class names become emphasis and tone' };
        case 'a':
          return { family: 'Link', parts: ['Link'], note: 'tone replaces the class; external links add target and a glyph' };
        case 'form':
          return { family: 'Form', parts: ['Form'], note: 'validation state moves into the fields' };
        case 'input':
          if (type === 'checkbox') return { family: 'Checkbox', parts: ['Checkbox'], note: 'the label is a child, not a sibling' };
          if (type === 'radio') return { family: 'RadioGroup', parts: ['Root', 'Radio'], note: 'radios belong to a group that names itself' };
          if (type === 'range') return { family: 'Slider', parts: ['Root', 'Track', 'Thumb'], note: 'value and arrow keys are owned by the slider' };
          if (type === 'search') return { family: 'SearchField', parts: ['Root', 'Label', 'Control'], note: 'a search field clears itself and announces results' };
          if (type === 'password') return { family: 'TextField', parts: ['Root', 'Group', 'Control', 'Reveal'], note: 'revealable is opt-in' };
          return { family: 'TextField', parts: ['Root', 'Label', 'Group', 'Control'], note: 'the label is a part, so it cannot drift from the input' };
        case 'select':
          return { family: 'Select', parts: ['Root', 'Trigger', 'Popover', 'ListBox'], note: 'options are a collection with keyboard typeahead' };
        case 'textarea':
          return { family: 'TextArea', parts: ['Root', 'Label', 'Control'], note: 'autosize and counter are props' };
        case 'table':
          return { family: 'DataTable', parts: ['DataTable'], note: 'columns are data, not markup; use numberCell and statusCell' };
        case 'dialog':
          return { family: 'Dialog', parts: ['Trigger', 'Overlay', 'Panel'], note: 'modal semantics, focus restore and Escape are included' };
        case 'details':
          return { family: 'Disclosure', parts: ['Root', 'Trigger', 'Panel'], note: 'one open at a time inside a Disclosure.Group' };
        case 'nav':
          return { family: 'Breadcrumbs', parts: ['Root', 'Item', 'Link'], note: 'a sidebar is NavigationTree instead; a trail is Breadcrumbs' };
        case 'progress':
          return { family: 'ProgressBar', parts: ['ProgressBar'], note: 'tone replaces ad-hoc colours; neutral is the default' };
        case 'mark':
          return { family: 'Badge', parts: ['Badge'], note: 'emphasis and tone replace the class' };
        case 'hr':
          return { family: 'Separator', parts: ['Separator'], note: 'logical, so it mirrors in RTL' };
        case 'img':
          return { family: 'Avatar', parts: ['Root', 'Image', 'Fallback'], note: 'a round image with a fallback is an avatar; anything else stays an img' };
        case 'h1':
        case 'h2':
        case 'h3':
          return { family: 'Typography', parts: [], note: 'type roles replace heading tags; keep the semantic level' };
        default:
          return null;
      }
    };

    const LAYOUT = new Set(['div', 'section', 'main', 'header', 'footer', 'article', 'aside', 'p', 'span']);
    // Parts of a family that has already been proposed: they do not need their own row, they need to be
    // inside it. A <tr> is not a gap, it is a DataTable waiting to happen.
    const ABSORBED = new Set(['label', 'option', 'optgroup', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'caption', 'li', 'ul', 'ol', 'summary', 'br', 'strong', 'em', 'small', 'time']);
    const mapped: { element: string; family: string; parts: string[]; note: string }[] = [];
    const layout: string[] = [];
    const absorbed: string[] = [];
    const gaps: string[] = [];
    const warnings: string[] = [];
    const seen = new Set<string>();

    for (const match of html.matchAll(/<([a-z][a-z0-9-]*)(\s[^>]*)?>/gi)) {
      const tag = match[1]!.toLowerCase();
      const attrs = match[2] ?? '';
      const rule = bySignature(tag, attrs);
      const signature = `${tag}${attrs}`.replace(/\s+/g, ' ').slice(0, 80);
      if (rule) {
        if (!seen.has(rule.family)) {
          seen.add(rule.family);
          mapped.push({ element: `<${tag}${/type\s*=\s*['"]([a-z]+)['"]/i.exec(attrs) ? ` type="${/type\s*=\s*['"]([a-z]+)['"]/i.exec(attrs)![1]}"` : ''}>`, ...rule });
        }
      } else if (LAYOUT.has(tag)) {
        if (!layout.includes(tag)) layout.push(tag);
      } else if (ABSORBED.has(tag)) {
        if (!absorbed.includes(tag)) absorbed.push(tag);
      } else if (!seen.has(tag)) {
        seen.add(tag);
        gaps.push(`<${tag}> has no family — keep it as markup, or say what behaviour it carries`);
      }
      if (/\sstyle\s*=/.test(attrs)) warnings.push(`inline style on <${tag}>: literal colours and spacing are what a theme cannot repaint`);
      if (/class\s*=\s*['"][^'"]*\b(btn|button|card|input|modal|dropdown|chip)\b/i.test(attrs)) {
        warnings.push(`class names on <${tag}> describe a component ("${/class\s*=\s*['"]([^'"]+)['"]/i.exec(attrs)?.[1] ?? ''}") — after the swap the class should not be needed`);
      }
      if (signature.length > 120) break;
    }

    return asText({
      summary: { families: mapped.length, layoutOnly: layout.length, absorbed: absorbed.length, gaps: gaps.length },
      mapped,
      layoutOnly: layout,
      absorbed,
      gaps,
      warnings: [...new Set(warnings)],
      next: 'call get_family or get_docs for each mapped family, and check_snippet on the result',
    });
  },

  get_token(args: { name: string }) {
    const name = args.name.startsWith('--') ? args.name : `--rdk-${args.name}`;
    const token = tokensFor().find((entry) => entry.name === name);
    return asText(token ?? { error: `unknown token "${name}" — call list_tokens with a prefix` });
  },

  get_docs(args: { id: string }) {
    const family = findFamily(args.id);
    if (!family) {
      // Non-component entrypoints (e.g. devtools) are documented as guides, not families.
      const guide = guideFor(args.id);
      if (guide) return asText({ id: args.id, kind: 'guide', mdx: guide });
      const didYouMean = suggestFamilies(args.id);
      return asText({
        error: `unknown family "${args.id}" — call list_families`,
        ...(didYouMean.length ? { didYouMean } : {}),
      });
    }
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
