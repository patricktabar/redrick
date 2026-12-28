import { useCallback, useEffect, useRef, useState } from 'react';
import snippets from '../../../../content/install-snippets.json';
import styles from './InstallCard.module.css';

/**
 * The install card: a window with the package-manager segmented control in its bar and the commands for the
 * selected manager in the well below.
 *
 * The commands live in `content/install-snippets.json` — one list of steps per snippet (`core`, `extras`, `mcp`,
 * `start`) — and the per-manager verbs are generated here, so npm / yarn / pnpm / bun cannot drift from each other
 * and a new package is one line in the JSON. The same file feeds Storybook through `DocPage`.
 *
 * The markdown marker is `<!-- install: core -->`: the site rewrites it to `<InstallCard snippet="core" />`
 * (prepare.mjs + MDXComponents), Storybook's DocPage renders the component itself.
 */
type Step = { install?: string[]; run?: string[] };
type Manager = 'npm' | 'yarn' | 'pnpm' | 'bun';
type Tone = 'prompt' | 'dim' | 'pkg' | 'cont';
type Token = { text: string; tone: Tone };
type Line = { tokens: Token[]; prompt: boolean };

const SNIPPETS = snippets as Record<string, Step[]>;
const MANAGERS: Manager[] = ['npm', 'yarn', 'pnpm', 'bun'];

/** What each manager types to add packages and to run a one-off binary. */
const INSTALL: Record<Manager, string> = { npm: 'npm i', yarn: 'yarn add', pnpm: 'pnpm add', bun: 'bun add' };
const RUNNER: Record<Manager, string> = { npm: 'npx -y', yarn: 'yarn dlx', pnpm: 'pnpm dlx', bun: 'bunx' };

/** A step list → the lines the card draws, per manager. The wrapped half of an install has no prompt. */
function buildLines(manager: Manager, steps: Step[]): Line[] {
  const lines: Line[] = [];
  for (const step of steps) {
    if (step.install?.length) {
      const [first, ...rest] = step.install;
      if (rest.length === 0) {
        lines.push({
          prompt: true,
          tokens: [
            { text: INSTALL[manager], tone: 'dim' },
            { text: ` ${first}`, tone: 'pkg' },
          ],
        });
      } else {
        lines.push({
          prompt: true,
          tokens: [
            { text: INSTALL[manager], tone: 'dim' },
            { text: ` ${first}`, tone: 'pkg' },
            { text: ' \\', tone: 'cont' },
          ],
        });
        lines.push({ prompt: false, tokens: [{ text: `    ${rest.join(' ')}`, tone: 'pkg' }] });
      }
    }
    if (step.run?.length) {
      const [pkg, ...args] = step.run;
      const tokens: Token[] = [
        { text: RUNNER[manager], tone: 'dim' },
        { text: ` ${pkg}`, tone: 'pkg' },
      ];
      if (args.length) tokens.push({ text: ` ${args.join(' ')}`, tone: 'dim' });
      lines.push({ prompt: true, tokens });
    }
  }
  return lines;
}

/** What the copy button writes: no prompt, no line continuation, one command per line. */
function copyText(lines: Line[]): string {
  const joined: string[] = [];
  for (const line of lines) {
    const text = line.tokens.map((token) => token.text).join('');
    const previous = joined[joined.length - 1];
    if (previous !== undefined && previous.endsWith(' \\')) {
      joined[joined.length - 1] = `${previous.slice(0, -2)} ${text.trim()}`;
    } else {
      joined.push(text);
    }
  }
  return joined.join('\n');
}

export function InstallCard({ snippet = 'core' }: { snippet?: string }) {
  const steps = SNIPPETS[snippet] ?? SNIPPETS.core ?? [];
  const [manager, setManager] = useState<Manager>('pnpm');
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const lines = buildLines(manager, steps);

  const copy = useCallback(() => {
    const text = copyText(buildLines(manager, steps));
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    });
  }, [manager, steps]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next =
      MANAGERS[(MANAGERS.indexOf(manager) + (event.key === 'ArrowRight' ? 1 : MANAGERS.length - 1)) % MANAGERS.length];
    if (next) setManager(next);
  };

  return (
    <div className={styles.card} data-install-card=''>
      <div className={styles.bar}>
        <div className={styles.lights} aria-hidden='true'>
          <i />
          <i />
          <i />
        </div>
        <div
          className={styles.seg}
          role='tablist'
          aria-label='Package manager'
          onKeyDown={onKeyDown}
        >
          {MANAGERS.map((value) => (
            <button
              key={value}
              type='button'
              role='tab'
              aria-selected={value === manager}
              tabIndex={value === manager ? 0 : -1}
              className={value === manager ? `${styles.segItem} ${styles.on}` : styles.segItem}
              onClick={() => setManager(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <button
          type='button'
          className={copied ? `${styles.copy} ${styles.done}` : styles.copy}
          aria-label={copied ? 'Copied' : 'Copy commands'}
          onClick={copy}
        >
          {copied ? (
            <>
              <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M4 12.5l5 5L20 6.5' />
              </svg>
              <span>Copied</span>
            </>
          ) : (
            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
              <rect x='9' y='9' width='11' height='11' rx='2' />
              <path d='M5 15V6a2 2 0 0 1 2-2h9' />
            </svg>
          )}
        </button>
      </div>
      <pre className={styles.code} role='tabpanel' aria-label={`${manager} commands`}>
        <code>
          {lines.map((line, index) => (
            <span key={index} className={styles.ln}>
              {line.prompt ? <span className={styles.prompt}>$</span> : null}
              {line.tokens.map((token, tokenIndex) => (
                <span key={tokenIndex} className={styles[token.tone]}>
                  {token.text}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export default InstallCard;
