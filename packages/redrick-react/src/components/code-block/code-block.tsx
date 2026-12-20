import { Highlight, Prism, type Language, type PrismTheme } from 'prism-react-renderer';
import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Button } from '../button/button.tsx';
import { IconCheck, IconCopy } from '../../lib/icons.tsx';
import './code-block.css';

/*
 * The bundled Prism has no shell or diff grammar, and those are two of the languages people paste most.
 * Two small grammars are cheaper than a second highlighter: comments, strings, variables, flags, and
 * the +/- of a patch.
 */
const languages = Prism.languages as Record<string, unknown>;
if (!languages.bash) {
  languages.bash = {
    comment: { pattern: /(^|[^\\])#.*/, lookbehind: true },
    string: [/"(?:\\[\s\S]|[^\\"])*"/, /'[^']*'/],
    variable: /\$\w+|\$\{[^}]+\}/,
    option: { pattern: /(^|\s)--?[\w-]+/, lookbehind: true },
    command: { pattern: /(^|\n)\s*(?:pnpm|npm|npx|node|git|cd|echo|mkdir|rm|cp|mv|curl)\b/, lookbehind: true },
  };
}
if (!languages.diff) {
  languages.diff = {
    inserted: { pattern: /^\+(?!\+).*$/m, alias: 'inserted' },
    deleted: { pattern: /^-(?!-).*$/m, alias: 'deleted' },
    coord: /^@@.*$/m,
    comment: /^#.*$/m,
  };
}
if (!languages.shell && languages.bash) {
  languages.shell = languages.bash;
}

/**
 * Syntax colours are the system's colours: every token reads a `--rdk-*` variable defined here, so a
 * theme or a scheme changes the code block without a second palette. Prism's theme API takes plain
 * strings, and `var(--x)` is a plain string.
 */
const theme: PrismTheme = {
  plain: {
    color: 'var(--rdk-code-ink)',
    backgroundColor: 'transparent',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: { color: 'var(--rdk-syntax-comment)', fontStyle: 'italic' },
    },
    { types: ['punctuation'], style: { color: 'var(--rdk-syntax-punctuation)' } },
    { types: ['property', 'tag', 'constant', 'symbol'], style: { color: 'var(--rdk-syntax-name)' } },
    { types: ['boolean', 'number'], style: { color: 'var(--rdk-syntax-number)' } },
    { types: ['selector', 'attr-name', 'string', 'char', 'builtin'], style: { color: 'var(--rdk-syntax-string)' } },
    { types: ['operator', 'entity', 'url'], style: { color: 'var(--rdk-syntax-punctuation)' } },
    { types: ['atrule', 'attr-value', 'keyword'], style: { color: 'var(--rdk-syntax-keyword)' } },
    { types: ['function', 'class-name'], style: { color: 'var(--rdk-syntax-function)' } },
    { types: ['command', 'variable'], style: { color: 'var(--rdk-syntax-keyword)' } },
    { types: ['option'], style: { color: 'var(--rdk-syntax-number)' } },
    { types: ['regex', 'important'], style: { color: 'var(--rdk-syntax-number)' } },
  ],
};

export type CodeLanguage = Language | (string & {});

export type DiffKind = 'added' | 'removed';

export interface CodeBlockDiff {
  /** 1-based line numbers that were added. */
  added?: number[];
  /** 1-based line numbers that were removed. */
  removed?: number[];
}

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The code, as written. Trailing newlines are dropped; indentation is kept exactly. */
  code: string;
  /** Prism language id: `tsx`, `ts`, `js`, `json`, `bash`, `css`, `html`, `python`, `sql`, `yaml`, `diff`. */
  language?: CodeLanguage;
  /** Shown in the bar instead of the language name. */
  filename?: string;
  showLineNumbers?: boolean;
  /** Copy button in the bar. On by default: code that cannot be copied is a screenshot. */
  copyable?: boolean;
  /**
   * Lines to mark as added or removed. With `language='diff'` and no `diff`, the marks are read from the
   * `+` and `-` prefixes — the same information, already in the text.
   */
  diff?: CodeBlockDiff;
}

/**
 * The gutter already draws the sign, so the text must not draw it a second time. Stripping happens on the
 * rendered tokens only: `code` keeps the `+`/`-`, because copying a patch without them gives you broken code.
 */
function withoutSign<T extends { content: string }>(tokens: T[], kind: DiffKind): T[] {
  const sign = kind === 'added' ? '+' : '-';
  // Prism opens a diff line with an empty plain token; the sign is on the next one that has text.
  const index = tokens.findIndex((token) => token.content.length > 0);
  const first = tokens[index];
  if (!first || !first.content.startsWith(sign)) return tokens;
  return tokens.map((token, i) => (i === index ? { ...token, content: token.content.slice(1) } : token));
}

/** A patch already says what changed; reading `+`/`-` off the text beats asking twice. */
function diffFromText(code: string): CodeBlockDiff {
  const added: number[] = [];
  const removed: number[] = [];
  code.split('\n').forEach((line, index) => {
    if (/^\+(?!\+\+)/.test(line)) added.push(index + 1);
    else if (/^-(?!--)/.test(line)) removed.push(index + 1);
  });
  return { added, removed };
}

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  { className, code, language = 'plain', filename, showLineNumbers = false, copyable = true, diff, ...props },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const marks = diff ?? (language === 'diff' ? diffFromText(code) : undefined);
  const added = new Set(marks?.added ?? []);
  const removed = new Set(marks?.removed ?? []);
  const marked = added.size > 0 || removed.size > 0;
  const kindOf = (line: number): DiffKind | undefined =>
    added.has(line) ? 'added' : removed.has(line) ? 'removed' : undefined;

  const copy = async () => {
    if (!(await writeToClipboard(code))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-code')}
      className={cx('rdk-code', className)}
      {...props}
    >
      <div {...part('rdk-code__bar')}>
        <span {...part('rdk-code__label')}>{filename ?? language}</span>
        {copyable ? (
          <Button
            emphasis='ghost'
            size='sm'
            {...part('rdk-code__copy')}
            aria-label={copied ? 'Copied' : 'Copy code'}
            onPress={copy}
          >
            {copied ? <IconCheck /> : <IconCopy />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </Button>
        ) : null}
      </div>
      <Highlight
        theme={theme}
        code={code.replace(/\s+$/, '')}
        language={language as Language}
      >
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre {...part('rdk-code__pre')}>
            <code {...part('rdk-code__code')}>
              {tokens.map((line, index) => {
                const lineProps = getLineProps({ line });
                const kind = kindOf(index + 1);
                return (
                  <span
                    {...lineProps}
                    key={index}
                    data-diff={kind}
                    data-rdk-part={markedName('rdk-code__line')}
                    className={cx('rdk-code__line', lineProps.className)}
                  >
                    {marked ? (
                      <span
                        {...part('rdk-code__mark')}
                        aria-hidden='true'
                      >
                        {kind === 'added' ? '+' : kind === 'removed' ? '−' : ''}
                      </span>
                    ) : null}
                    {showLineNumbers ? (
                      <span
                        {...part('rdk-code__number')}
                        aria-hidden='true'
                      >
                        {index + 1}
                      </span>
                    ) : null}
                    {kind ? (
                      <span {...part('rdk-code__sr')}>{kind === 'added' ? 'Added line: ' : 'Removed line: '}</span>
                    ) : null}
                    <span {...part('rdk-code__content')}>
                      {(kind ? withoutSign(line, kind) : line).map((token, key) => (
                        <span
                          {...getTokenProps({ token })}
                          key={key}
                        />
                      ))}
                    </span>
                  </span>
                );
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
});

/**
 * The async clipboard API is unavailable in an iframe without `clipboard-write` and on plain http. Falling
 * back to a selected textarea is old, ugly, and the only thing that works in both.
 */
async function writeToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fall through
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(field);
  }
}
