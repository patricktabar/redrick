import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BREAKPOINTS, useBreakpoint, useMediaQuery } from '../src/lib/breakpoints.ts';
import {
  applyScheme,
  ColorSchemeScript,
  colorSchemeScriptSource,
  readSchemePreference,
  resolveScheme,
  SCHEME_PREFERENCE_KEY,
} from '../src/lib/scheme.tsx';
import { TextArea } from '../src/components/text-area/index.ts';

const withMatchMedia = (matches: boolean) => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-rdk-scheme');
  document.documentElement.removeAttribute('data-rdk-theme');
});

describe('the scheme utilities', () => {
  it('resolves system against the machine', () => {
    expect(resolveScheme('system', true)).toBe('dark');
    expect(resolveScheme('system', false)).toBe('light');
    expect(resolveScheme('light', true)).toBe('light');
    expect(resolveScheme('dark', false)).toBe('dark');
  });

  it('reads a stored preference and ignores rubbish', () => {
    const store = { getItem: (key: string) => (key === SCHEME_PREFERENCE_KEY ? 'dark' : null) } as Storage;
    expect(readSchemePreference(SCHEME_PREFERENCE_KEY, store)).toBe('dark');

    const broken = { getItem: () => 'chartreuse' } as unknown as Storage;
    expect(readSchemePreference(SCHEME_PREFERENCE_KEY, broken)).toBe('system');
  });

  it('applies both the attribute and the native colour-scheme', () => {
    withMatchMedia(true);
    const resolved = applyScheme('dark');
    expect(resolved).toBe('dark');
    expect(document.documentElement.getAttribute('data-rdk-scheme')).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('builds a script that sets the attribute before paint', () => {
    const source = colorSchemeScriptSource({ themeAttribute: 'data-rdk-theme', themeStorageKey: 'rdk-theme' });
    expect(source).toContain('data-rdk-scheme');
    expect(source).toContain('prefers-color-scheme: dark');
    expect(source).toContain('data-rdk-theme');
    expect(source).not.toContain('undefined');

    // It has to be valid JavaScript, not a string that merely looks like it.
    expect(() => new Function(source)).not.toThrow();
  });

  it('renders the script inline', () => {
    const { container } = render(<ColorSchemeScript />);
    expect(container.querySelector('script')?.textContent).toContain('data-rdk-scheme');
  });
});

describe('the breakpoint hooks', () => {
  it('answers false when the engine has no matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);
    const { container } = render(<Probe />);
    expect(container.textContent).toBe('false|false');
  });

  it('reads the width it is asked about', () => {
    withMatchMedia(true);
    const { container } = render(<Probe />);
    expect(container.textContent).toBe('true|true');
  });

  it('names four widths', () => {
    expect(Object.keys(BREAKPOINTS)).toEqual(['compact', 'medium', 'wide', 'xwide']);
  });
});

function Probe() {
  const wide = useBreakpoint('wide');
  const any = useMediaQuery('(min-width: 1px)');
  return <span>{`${wide}|${any}`}</span>;
}

describe('the text area', () => {
  it('grows when asked to', () => {
    const { container } = render(
      <TextArea.Root autoResize>
        <TextArea.Label>Note</TextArea.Label>
        <TextArea.Control rows={3} />
      </TextArea.Root>,
    );
    expect(container.querySelector('.rdk-field')).toHaveAttribute('data-auto-resize');
  });

  it('is a fixed box by default', () => {
    const { container } = render(
      <TextArea.Root>
        <TextArea.Label>Note</TextArea.Label>
        <TextArea.Control rows={3} />
      </TextArea.Root>,
    );
    expect(container.querySelector('.rdk-field')).not.toHaveAttribute('data-auto-resize');
  });
});
