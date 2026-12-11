import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyTheme,
  applyThemeScript,
  initialScheme,
  resolveScheme,
  setScheme,
  storedScheme,
} from '../src/runtime.ts';

/**
 * The runtime half of the scheme contract. The parts worth pinning are the ones a consumer gets wrong:
 * the stored value beating the OS, the listener existing only for `system`, and the inline script agreeing
 * with the module (two copies of one rule drift silently otherwise).
 */

const fakeRoot = () => {
  const attributes = new Map<string, string>();
  return {
    attributes,
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    style: {} as { colorScheme?: string },
  };
};

const fakeMedia = (matches: boolean) => {
  const listeners = new Set<() => void>();
  return {
    matches,
    listeners,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };
};

const storage = () => {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  };
};

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = storage();
});

describe('theme runtime', () => {
  it('resolves system against the OS, and a fixed choice against itself', () => {
    expect(resolveScheme('system', true)).toBe('dark');
    expect(resolveScheme('system', false)).toBe('light');
    expect(resolveScheme('light', true)).toBe('light');
    expect(resolveScheme('dark', false)).toBe('dark');
  });

  it('stores the choice, including "system", under the key it is given', () => {
    setScheme('dark', { storageKey: 'franco.theme.scheme' });
    expect(storedScheme({ storageKey: 'franco.theme.scheme' })).toBe('dark');
    setScheme('system', { storageKey: 'franco.theme.scheme' });
    expect(initialScheme({ storageKey: 'franco.theme.scheme' })).toBe('system');
    // a different tenant's key is untouched
    expect(storedScheme({ storageKey: 'other.app' })).toBe('system');
  });

  it('paints the attribute and color-scheme before anything else runs', () => {
    const root = fakeRoot();
    const { scheme } = applyTheme('dark', {
      storageKey: 'k',
      root: root as unknown as HTMLElement,
      matchMedia: () => fakeMedia(false) as unknown as MediaQueryList,
    });
    expect(scheme).toBe('dark');
    expect(root.attributes.get('data-rdk-scheme')).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
  });

  it('listens to the OS only while the choice is system, and stops when disposed', () => {
    const root = fakeRoot();
    const media = fakeMedia(false);
    const fixed = applyTheme('light', {
      storageKey: 'k',
      root: root as unknown as HTMLElement,
      matchMedia: () => media as unknown as MediaQueryList,
    });
    expect(media.listeners.size).toBe(0);
    fixed.dispose();

    const system = applyTheme('system', {
      storageKey: 'k',
      root: root as unknown as HTMLElement,
      matchMedia: () => media as unknown as MediaQueryList,
    });
    expect(media.listeners.size).toBe(1);
    system.dispose();
    expect(media.listeners.size).toBe(0);
  });

  /* The inline script is a second copy of the rule, so it is tested against the first. */
  it('emits a pre-paint script that agrees with the module', () => {
    const script = applyThemeScript({ storageKey: 'franco.theme.scheme', attribute: 'data-rdk-scheme' });
    expect(script).toContain('franco.theme.scheme');
    expect(script).toContain('data-rdk-scheme');

    for (const [stored, prefersDark, expected] of [
      [null, true, 'dark'],
      [null, false, 'light'],
      ['light', true, 'light'],
      ['dark', false, 'dark'],
    ] as const) {
      const root = fakeRoot();
      const globals = globalThis as Record<string, unknown>;
      globals.localStorage = { getItem: () => stored, setItem: () => {} };
      globals.window = { matchMedia: () => ({ matches: prefersDark }) };
      globals.document = { documentElement: root };
      new Function(script)();
      expect(root.attributes.get('data-rdk-scheme')).toBe(expected);
      expect(expected).toBe(resolveScheme(stored ?? 'system', prefersDark));
      delete globals.window;
      delete globals.document;
    }
    vi.restoreAllMocks();
  });
});
