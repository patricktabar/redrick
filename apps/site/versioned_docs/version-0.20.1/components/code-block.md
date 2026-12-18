---
title: code-block
---

# CodeBlock

Code, read as text and copied as text.

<Canvas name="Playground" family="code-block" />
<!-- controls: Playground -->

## Parts

| Piece | What it does |
| --- | --- |
| bar | filename (or language) on the left, copy on the right |
| `showLineNumbers` | a gutter of numbers, `user-select: none` so a copy stays clean |
| `copyable` | the copy button; on by default |

## Syntax colours

Prism's theme API takes strings, so every token maps to our variables:

```css
--rdk-syntax-keyword: var(--rdk-tone-accent-text);
--rdk-syntax-string: var(--rdk-tone-success-text);
--rdk-syntax-number: var(--rdk-tone-warning-text);
--rdk-syntax-comment: var(--rdk-color-fg-subtle);
```

A theme or a scheme changes the block without a second palette, because there is no second palette. The
language set comes from Prism: `tsx`, `ts`, `jsx`, `js`, `json`, `bash`, `css`, `html`, `python`, `sql`,
`yaml`, `diff`, and the rest of its bundled grammars — an unknown id falls back to plain text rather than
throwing.

## Added and removed lines

Two ways in, one rendering.

```tsx
// a patch: marks are read from the text
<CodeBlock language='diff' code={patch} />

// anything else: marks by 1-based line number
<CodeBlock code={snippet} diff={{ added: [2, 5], removed: [4] }} />
```

A marked line gets a tint, a two-pixel rule on the inline start, and a `+` or `−` in the gutter — colour is
never the only signal, because a red line and a green line are the same line to eight percent of readers.
The sign is `aria-hidden`; screen readers hear "Added line: " before the code. It is drawn once, in the
gutter: on a `diff` block the `+`/`-` is stripped from the rendered text — but `code` keeps it, so **Copy**
still gives back a valid patch.

## Not yet

- **Side-by-side diff.** One column, coloured lines. Two columns need a shared scroll axis and a decision
  about which side owns the line number.
- **Word-level diff.** The unit is the line.
- **Wrap.** Long lines scroll; there is no soft-wrap toggle.
