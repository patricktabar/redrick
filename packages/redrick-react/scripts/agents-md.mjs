/**
 * AGENTS.md — the file a coding agent reads before touching a Redrick consumer.
 *
 * The prose is written here because it is a judgement; the inventory is generated from the registry, because
 * a list of 89 families maintained by hand is a list that is wrong by the third new family.
 */
import { writeFileSync } from 'node:fs';

const { registry } = await import(new URL('../dist/registry.js', import.meta.url).href);

const families = registry;
const tested = registry.filter((family) => family.status === 'tested').length;
const byTier = families.reduce((acc, family) => {
  acc[family.tier] = (acc[family.tier] ?? 0) + 1;
  return acc;
}, {});

const rows = families
  .slice()
  .sort((a, b) => a.id.localeCompare(b.id))
  .map(
    (family) =>
      `| \`${family.name}\` | \`@patricktabar/redrick-react/${family.id}\` | ${family.parts
        .map((part) => `\`${part}\``)
        .join(' ')} | ${family.tier} |`,
  );

const MARKER = '<!-- REDRICK-AGENTS-GENERATED: refresh with `npx @patricktabar/redrick-agents init --force` -->';

const document = `${MARKER}
# AGENTS.md

Redrick is a React component library: nine packages, ${families.length} component families, one token source.
This file is what an agent needs before writing code that uses it. It is **generated** from the registry —
the table at the bottom is the inventory, never a hand-kept list.

## Install

\`\`\`bash
pnpm add @patricktabar/redrick-react @patricktabar/redrick-tokens
\`\`\`

Peer requirement: React 19. Stylesheets arrive with each family; the tokens ship as one CSS file.

## Two imports per consumer

\`\`\`tsx
import '@patricktabar/redrick-tokens/tokens.css';   // once, at the app root
import { Button } from '@patricktabar/redrick-react/button';
\`\`\`

Each family is its own subpath package: importing \`Button\` does not pull in the table, the charts or the
calendar. Never import from the package root in application code — it exists for convenience in prototypes
and it is the slow path.

## Development tools (development only)

\`@patricktabar/redrick-react/devtools\` carries the console watermark and the inspection window — there is
no separate package to install. Mount the window once at the app root in development; it prints the watermark
and one \`console.info\` line with the shortcut (\`Ctrl+Shift+D\`), and in a production build it renders its
children and nothing else (\`force\` overrides that for staging and QA):

\`\`\`tsx
import { RedrickDevTools } from '@patricktabar/redrick-react/devtools';

<RedrickDevTools shortcut='Ctrl+Shift+D'><App /></RedrickDevTools>;
\`\`\`

Wrapping the app in \`<RedrickDevTools>\` (or \`RedrickProvider\`, which prints the watermark alone, with
\`hideBanner\` to turn it off) is what puts the watermark in the console: an app that skips both never shows it.
\`highlightParts()\` and \`outlineCustom()\` box the parts and flag elements added inside a Redrick tree; both
skip the window's own subtree. See the **Devtools** guide.

## The rules, in order of how often they are broken

1. **No styling system of your own.** The library is plain CSS with \`--rdk-*\` custom properties and
   \`data-*\` state attributes. Do not add Tailwind, CSS-in-JS, or a utility layer beside it. If a component
   does not fit, compose the parts or open an issue — do not restyle it with a class of your own.
2. **Tokens, never literals.** Colour, space, radius, type and elevation come from \`var(--rdk-…)\`. A hex
   value in application code is a defect, and it is the one this library can detect: the build fails on a
   \`var(--rdk-*)\` that does not exist.
3. **Behaviour comes from React Aria.** If you need focus management, keyboard navigation, a listbox, a
   combobox — use the family we ship. Do not re-implement a widget's keyboard contract.
4. **State is an attribute.** \`data-selected\`, \`data-disabled\`, \`data-size\`, \`data-tone\`. A component's
   appearance is driven by these, so styling by \`:has()\` or by a class you add is a change the library will
   overwrite on the next release.
5. **Text roles, not sizes.** \`<Text role="body-sm">\`, not \`fontSize: 14\`. A role carries family, size,
   weight, line height and letter spacing together; mixing a size from one role with the family of another
   is how a type ramp stops being one.

## Layout conventions

- **Serif is display.** \`display-*\` and \`headline-*\` are serif; \`title-*\` and everything a control says is
  sans; identifiers and code are mono.
- **Controls are rectangular.** \`rounded\` is the ladder; \`pill\` is a mode the component opts into
  (\`shape="pill"\`), never the default.
- **Density multiplies space**, not type: \`[data-rdk-density]\` on a container changes heights and gaps.
- **Surfaces are a ladder, not a colour.** Five roles on four steps of the family's ramp:
  \`bg-raised\` (overlays, a card inside a card), \`bg-surface\` (cards, tables, toolbars), \`bg-canvas\`
  (the page), \`bg-sunken\` (wells, table headers, code blocks), \`bg-field\` (the fill of a control).
  Choose by what the container is, not by how far it should look from the page; three nested levels is
  the ceiling, and a shadow never substitutes for a level. Hover and active step to \`bg-hover\` /
  \`bg-active\` without changing role.

## Sizes

One ladder, in tokens: \`2xs 24 · xs 28 · sm 32 · md 40 · lg 48 · xl 56\`, multiplied by the density scale.
A family declares the subset it supports — controls take \`sm | md | lg\`, avatars \`xs…xl\`. Do not invent a
height between two steps.

## Verify before you claim it works

\`\`\`bash
pnpm build          # typecheck + bundle, and regenerates the subpath exports
pnpm test           # 191 unit tests, including every token reference
pnpm docs:build     # Storybook, which is where a family is judged
\`\`\`

A component change is not done until a screenshot in both schemes says so. Measure with
\`getComputedStyle\` and \`getBoundingClientRect\` before judging the picture: the eye is wrong about alignment
more often than the coordinates are.

## Inventory

| Family | Import | Parts | Tier |
| --- | --- | --- | --- |
${rows.join('\n')}

Tier A–D is the audit depth, not a quality ranking. **${families.length}** families across the tiers
(${Object.entries(byTier)
  .sort()
  .map(([tier, count]) => `${tier}: ${count}`)
  .join(', ')}); ${tested} of them carry unit tests, the rest are verified through Storybook.

## Where the rest is written down

- \`DESIGN.md\` — the tokens in the schema design tools read, generated from the same source as the CSS.
- \`docs/ai-surfaces.md\` — why the AI-surface families exist and what they compose.
- \`ROADMAP.md\` — what is shipped, what is a pattern rather than a family, and the decisions behind both.
- The MCP server (\`@patricktabar/redrick-mcp\`) — the same knowledge, answerable.
`;

// Not the repo's own AGENTS.md: that one is about working *on* Redrick. This one ships to consumers.
writeFileSync(new URL('../../redrick-agents/AGENTS.md', import.meta.url), document);
console.log(`[agents-md] ${families.length} families, ${document.split('\n').length} lines`);
