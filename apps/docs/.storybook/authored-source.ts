/**
 * The code panel prints what Storybook extracted from the story file, and what it extracts is not
 * always what a consumer writes.
 *
 * Two shapes reach the panel, and only one of them is a snippet:
 *
 * - An args-only story is printed from its args and the component the `meta` names — usually right.
 * - A story with a `render` arrives as its *declaration*, the Storybook object itself:
 *
 *       {
 *         render: () => <div style={{ display: 'grid' }}>…</div>
 *       }
 *
 *   Nobody writes that. The wrapper is Storybook's, not the component's, so the panel printed it and
 *   the reader had to find the JSX inside it.
 *
 * This transform unwraps the declaration to the JSX the story wrote and drops the `{...args}` spreads,
 * which are Storybook plumbing too: the Controls table above the canvas is where the args live, and a
 * reader copying a snippet has no `args` to spread.
 *
 * It cannot invent what is not in the string. A story that renders a local helper (`<Rail />`) prints
 * the helper's name, not the markup it builds, and an authored snippet is the only fix there — the
 * story passes `parameters.docs.source.code` when that is the case.
 */

/** `const Playground: Story = …` / `export const Playground = …` — the declaration, not its value. */
const STORY_DECLARATION = /^(?:export\s+)?(?:const|let|var)\s+[A-Za-z_$][\w$]*(?:\s*:\s*[^=]+)?\s*=\s*/;

export function authoredSource(code: string): string {
  const source = code.trim();
  const body = renderedJsx(source);
  return body ?? source;
}

/** The JSX a `render` returns, or null when the source is not a story declaration at all. */
function renderedJsx(source: string): string | null {
  const declaration = source.replace(STORY_DECLARATION, '').trim();
  if (!declaration.startsWith('{')) return null;

  const render = property(declaration, 'render');
  if (!render) return null;
  const arrow = render.value.indexOf('=>');
  if (arrow === -1) return null;

  const from = arrow + 2;
  const found = jsxAt(render.value, from);
  if (!found) return null;

  // A body that starts on the `render:` line was reprinted by Storybook one level deeper than the
  // attribute objects it contains; a body with statements carries its own column, and that column is
  // the anchor every line below it was written against.
  const inline = !render.value.slice(from, found.start).includes('\n');
  const cut = inline ? render.indent : found.column;
  const lines = found.jsx.split('\n');
  const aligned = [lines[0] ?? '', ...lines.slice(1).map((line) => line.slice(cut))];
  return dedent(realign(aligned).join('\n'));
}

/**
 * Storybook reprints the JSX with its first line on the arrow's line and the element tree one level
 * deeper than it prints the attribute objects, which is why every child came out two columns right of
 * where it reads. The attribute bodies are already right, so only the lines outside them move.
 */
function realign(lines: string[]): string[] {
  const first = lines[0];
  if (first === undefined) return lines;
  const out = [first.trim()];
  let objects = occurrences(first, '{{') - occurrences(first, '}}');
  for (const line of lines.slice(1)) {
    const text = line.trimStart();
    const insideObject = objects > 0 || text.startsWith('}');
    out.push(!insideObject && line.startsWith('  ') ? line.slice(2) : line);
    objects += occurrences(line, '{{') - occurrences(line, '}}');
  }
  return out;
}

function occurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

/** The JSX an expression returns, where it starts, and the column its first line sits at. */
function jsxAt(text: string, from: number): { jsx: string; start: number; column: number } | null {
  let i = from;
  while (i < text.length && /\s/.test(text[i] ?? '')) i += 1;
  if (text[i] === '(') {
    const end = closing(text, i);
    return end === -1 ? null : jsxAt(text.slice(0, end), i + 1);
  }
  if (text[i] === '{') {
    const end = closing(text, i);
    if (end === -1) return null;
    const returned = /\breturn\b/.exec(text.slice(i + 1, end));
    if (!returned) return null;
    return jsxAt(text.slice(0, end), i + 1 + returned.index + returned[0].length);
  }
  const rest = text.slice(i);
  if (!rest.startsWith('<')) return null;
  // The anchor is the indentation of the line the JSX starts on: `render: () => <div` sits at the
  // object's own indent, a `return <>` inside a body sits at the body's indent, and either way the
  // lines below it were written relative to that.
  const lineStart = text.lastIndexOf('\n', i) + 1;
  const column = /^[ \t]*/.exec(text.slice(lineStart))?.[0].length ?? 0;
  const jsx = snippet(rest.replace(/[;,]\s*$/, '').trim());
  return jsx ? { jsx, start: i, column } : null;
}

/** A snippet is authored JSX; the two edits here remove Storybook's plumbing from it. */
function snippet(jsx: string): string {
  return jsx
    .replace(/[ \t]*\{\.\.\.args\}[ \t]*\r?\n/g, '')
    .replace(/[ \t]*\{\.\.\.args\}[ \t]*/g, '')
    .replace(/(<[A-Za-z][\w.$]*)[ \t]{2,}/g, '$1 ')
    .replace(/<([A-Za-z][\w.$]*)\s*\n\s*>/g, '<$1>')
    .trim();
}

/** The value of `key` in an object literal, with the column `key` starts at. */
function property(object: string, key: string): { value: string; indent: number } | null {
  const at = keyIndex(object, key);
  if (at === -1) return null;
  const colon = object.indexOf(':', at + key.length);
  if (colon === -1) return null;
  const end = expressionEnd(object, colon + 1);
  if (end === -1) return null;
  const lineStart = object.lastIndexOf('\n', at) + 1;
  return { value: object.slice(colon + 1, end).trim(), indent: at - lineStart };
}

/** Where `key:` sits at the object's own level, past the strings and the nested braces. */
function keyIndex(object: string, key: string): number {
  let depth = 0;
  for (let i = 0; i < object.length; i += 1) {
    const char = object[i];
    if (char === '"' || char === "'" || char === '`') {
      i = skipString(object, i);
      continue;
    }
    if (char === '{' || char === '[' || char === '(') depth += 1;
    else if (char === '}' || char === ']' || char === ')') depth -= 1;
    else if (
      depth === 1 &&
      object.startsWith(key, i) &&
      !/[\w$.]/.test(object[i - 1] ?? '') &&
      /^\s*:/.test(object.slice(i + key.length, i + key.length + 8))
    ) {
      return i;
    }
  }
  return -1;
}

/** The index where an expression starting at `start` ends: a `,` or the object's closing brace. */
function expressionEnd(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    const char = source[i];
    if (char === '"' || char === "'" || char === '`') {
      i = skipString(source, i);
      continue;
    }
    if (char === '(' || char === '[' || char === '{') depth += 1;
    else if (char === ')' || char === ']' || char === '}') {
      if (depth === 0) return i;
      depth -= 1;
    } else if (char === ',' && depth === 0) return i;
  }
  return -1;
}

/** The index of the bracket that closes the one at `start` — `(`, `[` or `{`. */
function closing(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    const char = source[i];
    if (char === '"' || char === "'" || char === '`') {
      i = skipString(source, i);
      continue;
    }
    if (char === '(' || char === '[' || char === '{') depth += 1;
    else if (char === ')' || char === ']' || char === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** The index of the quote that closes the string at `start`; a backtick also carries `${}` bodies. */
function skipString(source: string, start: number): number {
  const quote = source[start];
  for (let i = start + 1; i < source.length; i += 1) {
    if (source[i] === '\\') {
      i += 1;
      continue;
    }
    if (quote === '`' && source[i] === '$' && source[i + 1] === '{') {
      i = closing(source, i + 1);
      continue;
    }
    if (source[i] === quote) return i;
  }
  return source.length;
}

/** Take the common indentation off every non-empty line and drop the blank ones at the edges. */
function dedent(text: string): string {
  const lines = text
    .replace(/^\s*\n/, '')
    .replace(/\s*$/, '')
    .split('\n');
  const indents = lines.filter((line) => line.trim()).map((line) => /^[ \t]*/.exec(line)?.[0].length ?? 0);
  const cut = indents.length > 0 ? Math.min(...indents) : 0;
  return lines
    .map((line) => line.slice(cut))
    .join('\n')
    .trim();
}
