import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emojiSupported, printBanner, ART, ART_TINTS } from '../src/devtools/banner.ts';
import { RedrickProvider } from '../src/devtools/provider.tsx';

const capture = () => {
  const calls: string[][] = [];
  return {
    calls,
    target: { info: (...args: Parameters<Console['info']>) => calls.push(args.map(String)) },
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

    expect(calls).toHaveLength(3);
    const art = calls[0] ?? [];
    expect(art[0]).toContain('%c');
    expect(art[0]).not.toBe(`%c${ART}`);
    // A style argument is the thing consoles cap, so the count is an invariant.
    const artStyles = art.slice(1) as string[];
    expect(artStyles.length).toBeGreaterThan(1);
    expect(artStyles.length).toBeLessThanOrEqual(200);
    // Drawn on the console's own ground: deep reds on light, the cold-to-hot field on dark. No background
    // is painted — Chrome renders `%c` backgrounds as stripes between lines.
    expect(artStyles.every((style) => !style.includes('background'))).toBe(true);
    const tints = artStyles.map((style) => style.split('color: ')[1]?.split(';')[0] ?? '').filter(Boolean);
    expect(tints.length).toBeGreaterThan(20);
    expect(tints.every((tint) => ART_TINTS.light.includes(tint))).toBe(true);
    expect(new Set(tints).size).toBeGreaterThanOrEqual(3);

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
    // Dark console: the same drawing, in the cold-to-hot field.
    const darkArtStyles = ((calls[0] ?? []).slice(1) as string[]).map((style) => style.split('color: ')[1]?.split(';')[0] ?? '');
    expect(darkArtStyles.every((tint) => !tint.includes('#b3232d'))).toBe(true);
    expect(darkArtStyles.every((tint) => tint === '' || ART_TINTS.dark.includes(tint))).toBe(true);
    expect(darkArtStyles.length).toBeLessThanOrEqual(200);
    // Find the link line by its content: indexing by position broke the moment the banner grew a third line.
    const darkLink = calls.find((call) => String(call[0]).includes('%c@patricktabar/redrick'));
    expect(darkLink?.[2]).toContain('#ff7b7b');
    expect(darkLink?.[4]).toContain('#ff7b7b');

    media.flip(false);
    // Two schemes print six: art, version and the catalogue line each time.
    expect(calls).toHaveLength(6);
    const lightLink = calls
      .slice(3)
      .find((call) => String(call[0]).includes('%c@patricktabar/redrick'));
    expect(lightLink?.[2]).toContain('#b3232d');

    stop();
    media.flip(true);
    // Two schemes print six: art, version and the catalogue line each time.
    expect(calls).toHaveLength(6);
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
  it('prints by default', () => {
    stubMedia(false);
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    render(
      <RedrickProvider>
        <span>app</span>
      </RedrickProvider>,
    );
    expect(screen.getByText('app')).toBeInTheDocument();
    // Three lines: the art, the version line, and the catalogue hint a team that never opens the docs will read.
    expect(log).toHaveBeenCalledTimes(3);
  });

  it('stays silent when hideBanner is passed', () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    render(
      <RedrickProvider hideBanner>
        <span>app</span>
      </RedrickProvider>,
    );
    expect(screen.getByText('app')).toBeInTheDocument();
    expect(log).not.toHaveBeenCalled();
  });

  it('prints once even under StrictMode, and not again on re-render', () => {
    stubMedia(false);
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});

    const tree = (
      <StrictMode>
        <RedrickProvider>
          <span>app</span>
        </RedrickProvider>
      </StrictMode>
    );
    const { rerender } = render(tree);

    expect(log).toHaveBeenCalledTimes(3);
    rerender(tree);
    expect(log).toHaveBeenCalledTimes(3);
  });
});

describe('the built version', () => {
  it('is the manifest version stamped into the compiled module, never a hand-typed string', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as { version: string };
    const built = readFileSync(join(process.cwd(), 'dist/devtools/version.js'), 'utf8');

    expect(built).toContain(`export const REDRICK_VERSION = ${JSON.stringify(pkg.version)}`);
  });

  it('names the catalogue, and stays quiet when the app prints its own', () => {
    stubMedia(false);
    const { calls, target } = capture();
    printBanner({ target, version: '1.2.3' })();

    const hint = calls[2]?.[0] ?? '';
    expect(hint).toContain('@patricktabar/redrick-agents');
    expect(hint).toContain('@patricktabar/redrick-mcp');

    const quiet = capture();
    printBanner({ target: quiet.target, version: '1.2.3', quietCatalogue: true })();
    expect(quiet.calls).toHaveLength(2);
  });
});
