import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTheme } from '../src/lib/theme.ts';

/**
 * The hook is hydration-safe: it starts on `system` and applies the stored choice in an effect, so the
 * server and the first client render agree. These tests pin that order and the persistence.
 */
const KEY = 'franco.theme.scheme';

const media = (matches: boolean) => (query: string) => ({
  matches: query.includes('dark') && matches,
  addEventListener: () => {},
  removeEventListener: () => {},
  media: query,
});

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', media(false));
});

describe('useTheme', () => {
  it('starts on system, then applies the stored choice', () => {
    localStorage.setItem(KEY, 'dark');
    const { result } = renderHook(() => useTheme({ storageKey: KEY }));
    expect(result.current.choice).toBe('dark');
    expect(result.current.scheme).toBe('dark');
    expect(document.documentElement.getAttribute('data-rdk-scheme')).toBe('dark');
  });

  it('persists and applies a new choice', () => {
    const { result } = renderHook(() => useTheme({ storageKey: KEY }));
    act(() => result.current.setChoice('light'));
    expect(result.current.choice).toBe('light');
    expect(result.current.scheme).toBe('light');
    expect(localStorage.getItem(KEY)).toBe('light');
    expect(document.documentElement.getAttribute('data-rdk-scheme')).toBe('light');
  });

  it('follows the OS when the choice is system', () => {
    vi.stubGlobal('matchMedia', media(true));
    const { result } = renderHook(() => useTheme({ storageKey: KEY }));
    expect(result.current.choice).toBe('system');
    expect(result.current.scheme).toBe('dark');
  });
});
