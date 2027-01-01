import { Compartment, EditorState, type Extension } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers as lineNumbersExtension,
  placeholder as placeholderExtension,
} from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { forwardRef, useEffect, useRef, type HTMLAttributes } from 'react';
import { part } from '../../lib/part.ts';
import './code-editor.css';

export interface CodeEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Controlled value. Leave it out and the editor keeps its own document. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /**
   * A CodeMirror language extension — `json()`, `javascript()`, `python()` — imported by the caller.
   * The package ships none: sixteen grammars in a composer is not a lightweight editor.
   */
  language?: Extension;
  readOnly?: boolean;
  /** Line numbers in the gutter. On by default: code without them cannot be quoted in a review. */
  lineNumbers?: boolean;
  /** Soft wrap. Off by default: a wrapped line of code lies about its indentation. */
  wrap?: boolean;
  /** The accessible name. A code editor with no label is an unexplored text box. */
  label: string;
  /** Fixed height in pixels; without it the editor is as tall as its content. */
  height?: number;
  placeholder?: string;
}

const readVar = (el: HTMLElement, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

/**
 * The CodeMirror theme, built from our tokens at mount and rebuilt when the colour mode changes.
 *
 * CodeMirror cannot take CSS variables: its theme is an object of literal strings. So the values are read
 * off a live element — which is also why the theme is a compartment rather than a constant.
 */
function buildHighlight(host: HTMLElement) {
  // Tags, not CodeMirror's generated class names: those are internal and change between releases.
  return HighlightStyle.define([
    { tag: tags.keyword, color: readVar(host, '--rdk-syntax-keyword') },
    { tag: [tags.string, tags.special(tags.string)], color: readVar(host, '--rdk-syntax-string') },
    { tag: [tags.number, tags.bool, tags.null], color: readVar(host, '--rdk-syntax-number') },
    {
      tag: [tags.comment, tags.lineComment, tags.blockComment],
      color: readVar(host, '--rdk-syntax-comment'),
      fontStyle: 'italic',
    },
    { tag: [tags.propertyName, tags.attributeName], color: readVar(host, '--rdk-color-fg-default') },
    { tag: [tags.function(tags.variableName), tags.labelName], color: readVar(host, '--rdk-tone-accent-text') },
    { tag: tags.punctuation, color: readVar(host, '--rdk-color-fg-muted') },
  ]);
}

function buildTheme(host: HTMLElement): Extension {
  const dark =
    readVar(host, '--rdk-color-bg-canvas').startsWith('#0') || readVar(host, '--rdk-color-fg-default').startsWith('#e');
  return EditorView.theme(
    {
      '&': {
        backgroundColor: readVar(host, '--rdk-color-bg-field') || 'transparent',
        color: readVar(host, '--rdk-color-fg-default'),
        fontFamily: readVar(host, '--rdk-font-family-mono'),
        fontSize: readVar(host, '--rdk-font-size-code') || '13px',
      },
      '.cm-content': { padding: '10px 0', caretColor: readVar(host, '--rdk-color-fg-default') },
      '.cm-scroller': { lineHeight: '1.55' },
      '.cm-gutters': {
        backgroundColor: 'transparent',
        color: readVar(host, '--rdk-color-fg-subtle'),
        border: 'none',
      },
      '.cm-activeLine': { backgroundColor: readVar(host, '--rdk-color-bg-surface') },
      '.cm-activeLineGutter': { backgroundColor: 'transparent' },
      /*
       * No outline here. CodeMirror draws it on `.cm-editor`, which has its own (absent) corner radius and
       * sits inside a wrapper that clips: the ring came out rounded differently from the block and cut off
       * at the edges. The ring belongs to the wrapper, where the radius is (see code-editor.css).
       */
      '&.cm-focused': { outline: 'none' },
      '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
        backgroundColor: readVar(host, '--rdk-tone-accent-subtle'),
      },
      '.cm-cursor': { borderLeftColor: readVar(host, '--rdk-color-fg-default') },
    },
    { dark },
  );
}

/**
 * A code field with the editor's manners: syntax highlighting, bracket matching, undo, find, tab indentation.
 *
 * It is a thin binding over CodeMirror 6 — not a wrapper package. The editor owns editing; this owns the
 * theme, the React lifecycle and the accessible name.
 */
export const CodeEditor = forwardRef<HTMLDivElement, CodeEditorProps>(function CodeEditor(
  {
    value,
    defaultValue = '',
    onChange,
    language,
    readOnly = false,
    lineNumbers = true,
    wrap = false,
    label,
    height,
    placeholder,
    className,
    ...props
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartment = useRef(new Compartment());
  const highlightCompartment = useRef(new Compartment());
  const optionsCompartment = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // One editor for the lifetime of the element: recreating it on every prop change would lose the selection.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const extensions: Extension[] = [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onChangeRef.current?.(update.state.doc.toString());
      }),
      highlightCompartment.current.of(syntaxHighlighting(buildHighlight(host))),
      themeCompartment.current.of(buildTheme(host)),
      optionsCompartment.current.of([]),
    ];
    if (language) extensions.push(language);
    if (placeholder) extensions.push(placeholderExtension(placeholder));

    const view = new EditorView({
      state: EditorState.create({ doc: value ?? defaultValue, extensions }),
      parent: host,
    });
    viewRef.current = view;

    // A theme switch changes the tokens under us, and CodeMirror holds copies: rebuild on either scheme move.
    const observer = new MutationObserver(() => {
      // Both carry literal colours: the chrome *and* the syntax palette have to move with the scheme, or a
      // light background ends up under dark-theme tokens.
      view.dispatch({
        effects: [
          themeCompartment.current.reconfigure(buildTheme(host)),
          highlightCompartment.current.reconfigure(syntaxHighlighting(buildHighlight(host))),
        ],
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'data-rdk-theme', 'data-rdk-scheme', 'data-rdk-density', 'style'],
    });

    return () => {
      observer.disconnect();
      view.destroy();
      viewRef.current = null;
    };
    // The editor is created once; `value` is applied by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, placeholder]);

  // Read-only, wrapping and gutters are reconfigured in place, so typing focus survives the change.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const options: Extension[] = [EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)];
    if (lineNumbers) options.push(lineNumbersExtension());
    if (wrap) options.push(EditorView.lineWrapping);
    view.dispatch({ effects: optionsCompartment.current.reconfigure(options) });
  }, [readOnly, lineNumbers, wrap]);

  // An external `value` replaces the document only when it actually differs, or the cursor jumps on every keystroke.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || value === undefined) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    view.dispatch({ changes: { from: 0, to: current.length, insert: value } });
  }, [value]);

  return (
    <div
      ref={(node) => {
        hostRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      {...part('rdk-code-editor', className)}
      data-rdk-sheen='true'
      style={height ? { height } : undefined}
      data-read-only={readOnly ? '' : undefined}
      role='group'
      aria-label={label}
      {...props}
    />
  );
});
