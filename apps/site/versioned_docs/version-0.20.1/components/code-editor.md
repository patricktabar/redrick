---
title: CodeEditor
---

# CodeEditor

A code field with the editor's manners: highlighting, undo, find, bracket matching, tab indentation.

<Canvas name="Playground" family="code-editor" />
<!-- controls: Playground -->

## CodeMirror, bound directly

This is a ~150-line binding over CodeMirror 6, not a wrapper package. We own the version the consumer never
sees — the same rule we apply to Recharts — and a wrapper we cannot patch sits between us and every release.

## Languages are opt-in

`language` takes a CodeMirror extension the caller imports:

```tsx

<CodeEditor label='Configuration' language={json()} />
```

The package ships no grammar. A chat composer that pulls sixteen languages is not lightweight; an editor that
needs one imports one.

## Tokens, not a second palette

The theme is built at mount by reading `--rdk-*` off a live element, and rebuilt when the colour mode
changes — CodeMirror's theme is an object of literal strings, so it cannot hold a CSS variable. Highlighting is
a `HighlightStyle` over `tags`, never over CodeMirror's generated class names (`ͼb`), which are internal and
change between releases.

## Props that matter

| Prop | Default | Why |
| --- | --- | --- |
| `label` | required | a code editor with no name is an unexplored text box |
| `lineNumbers` | `true` | code that cannot be quoted by line is code you cannot review |
| `wrap` | `false` | a wrapped line lies about its indentation |
| `readOnly` | `false` | still selectable, still searchable — a view, not a disabled input |

## Not yet

- **Form field.** `CodeEditor.Field` (label, description, error) is not built; wrap it in `Form.Field` by hand.
- **Diff mode.** The `CodeBlock` carries `diff`; the editor does not.
- **Collaboration.** CodeMirror supports it; we ship no presence layer.
