import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emojiSupported, printBanner, ART } from '../src/devtools/banner.ts';
import { RedrickProvider } from '../src/devtools/provider.tsx';

const capture = () => {
  const calls: string[][] = [];
  return {
    calls,
    target: { log: (...args: Parameters<Console['log']>) => calls.push(args.map(String)) },
  };
};

/** A `matchMedia` whose change listeners can be fired, so the re-print is exercised rather than assumed. */
const stubMedia = (matches: boolean) => {
  const listeners = new Set<() => void>();
  const query = {
    matches,
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    dispatchEvent: () => false,
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
  return {
    listeners,
    flip(next: boolean) {
      query.matches = next;
      for (const listener of listeners) listener();
    },
  };
};

afterEach(() => {
  Reflect.deleteProperty(document, 'fonts');
});

describe('printBanner', () => {
  it('prints the art in the accent on a light console, and the link in the same accent', () => {
    stubMedia(false);
    const { calls, target } = capture();

    const stop = printBanner({ target, version: '1.2.3' });
    stop();

    expect(calls).toHaveLength(2);
    const art = calls[0] ?? [];
    expect(art[0]).toContain('%c');
    expect(art[0]).not.toBe(`%c${ART}`);
    // A style argument is the thing consoles cap, so the count is an invariant: the renderer widens its
    // colour runs until the message fits the budget.
    const artStyles = art.slice(1) as string[];
    expect(artStyles.length).toBeGreaterThan(1);
    expect(artStyles.length).toBeLessThanOrEqual(200);
    // The art brings its own plate, so it survives a white console: every segment paints a ground.
    expect(artStyles.every((style) => style.includes('background: rgb('))).toBe(true);
    const tints = artStyles.map((style) => style.split('color: ')[1]?.split(';')[0] ?? '').filter(Boolean);
    expect(tints.length).toBeGreaterThan(20);
    expect(tints.every((tint) => tint.startsWith('hsl('))).toBe(true);
    // Hue by row, lightness by density: several distinct tints, not one flat colour.
    expect(new Set(tints).size).toBeGreaterThan(6);

    const line = calls[1] ?? [];
    const plain = (line[0] ?? '').replaceAll('%c', '');
    expect(plain).toContain('@patricktabar/redrick v1.2.3');
    expect(plain).toContain('github.com/patricktabar/redrick');
    expect(line[2]).toContain('#b3232d');
    expect(line[4]).toContain('#b3232d');
  });

  it('uses the dark accent and re-prints when the scheme changes', () => {
    const media = stubMedia(true);
    const { calls, target } = capture();

    const stop = printBanner({ target, version: '1.2.3' });
    // Same drawing and same plate on both schemes: the console's scheme decides the accent line, not the art.
    const darkArtStyles = (calls[0] ?? []).slice(1) as string[];
    expect(darkArtStyles.every((style) => style.includes('background: rgb('))).toBe(true);
    expect(darkArtStyles.every((style) => !style.includes('#b3232d'))).toBe(true);
    expect(darkArtStyles.length).toBeLessThanOrEqual(200);
    expect(calls[1]?.[2]).toContain('#ff7b7b');
    expect(calls[1]?.[4]).toContain('#ff7b7b');

    media.flip(false);
    expect(calls).toHaveLength(4);
    expect(calls[3]?.[2]).toContain('#b3232d');

    stop();
    media.flip(true);
    expect(calls).toHaveLength(4);
  });
});

describe('emojiSupported', () => {
  it('is false without an emoji font, and the line is printed without the glyph', () => {
    stubMedia(false);
    const { calls, target } = capture();

    expect(emojiSupported()).toBe(false);
    const stop = printBanner({ target, version: '1.2.3' });
    stop();

    expect(calls[1]?.[0]).not.toContain('🐙');
  });

  it('asks each family on its own, and still prints no glyph — the probe is a guard, not a switch', () => {
    const check = vi.fn((font: string) => font.includes('"Noto Color Emoji"'));
    Object.defineProperty(document, 'fonts', { value: { check }, configurable: true });
    const measureText = vi.fn((text: string) => ({ width: text === '🐙' ? 16 : 8 }));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      font: '',
      measureText,
    } as unknown as CanvasRenderingContext2D);

    expect(emojiSupported()).toBe(true);
    expect(check).toHaveBeenCalledWith('16px "Apple Color Emoji"');
    expect(check).toHaveBeenCalledWith('16px "Segoe UI Emoji"');
    expect(check).toHaveBeenCalledWith('16px "Noto Color Emoji"');
    // The comma list is the trap: it is true only when all three families exist, which is never on one OS.
    expect(check).not.toHaveBeenCalledWith('16px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"');

    stubMedia(false);
    const { calls, target } = capture();
    const stop = printBanner({ target, version: '1.2.3' });
    stop();
    // The rendered banner settled on wordmark, version, URL: a machine with an emoji font prints the same line.
    expect(calls[1]?.[0]).toContain('%cgithub.com/patricktabar/redrick');
    expect(calls[1]?.[0]).not.toContain('🐙');
  });
});

describe('RedrickProvider', () => {
  it('prints by default in development', () => {
    stubMedia(false);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <RedrickProvider>
        <span>app</span>
      </RedrickProvider>,
    );
    expect(screen.getByText('app')).toBeInTheDocument();
    // One block is two lines: the art and the version line.
    expect(log).toHaveBeenCalledTimes(2);
  });

  it('stays silent when the app says so', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <RedrickProvider banner={false}>
        <span>app</span>
      </RedrickProvider>,
    );
    expect(screen.getByText('app')).toBeInTheDocument();
    expect(log).not.toHaveBeenCalled();
  });

  it('stays silent in a production build', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const env = process.env;
    process.env = { ...env, NODE_ENV: 'production' };
    try {
      render(
        <RedrickProvider>
          <span>app</span>
        </RedrickProvider>,
      );
      expect(log).not.toHaveBeenCalled();
    } finally {
      process.env = env;
    }
  });

  it('prints once even under StrictMode, and not again on re-render', () => {
    stubMedia(false);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});

    const tree = (
      <StrictMode>
        <RedrickProvider banner>
          <span>app</span>
        </RedrickProvider>
      </StrictMode>
    );
    const { rerender } = render(tree);

    expect(log).toHaveBeenCalledTimes(2);
    rerender(tree);
    expect(log).toHaveBeenCalledTimes(2);
  });
});

describe('the built version', () => {
  it('is the manifest version stamped into the compiled module, never a hand-typed string', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as { version: string };
    const built = readFileSync(join(process.cwd(), 'dist/devtools/version.js'), 'utf8');

    expect(built).toContain(`export const REDRICK_VERSION = ${JSON.stringify(pkg.version)}`);
  });
});
