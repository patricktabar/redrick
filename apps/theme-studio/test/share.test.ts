import { describe, expect, it } from 'vitest';
import { initialState } from '../src/theme.ts';
import { decodeState, encodeState } from '../src/share.ts';

describe('a theme in a URL', () => {
  it('round-trips a theme', () => {
    const state = { ...initialState, accent: '#1c7ed6', scheme: 'dark' as const, radiusScale: 0.5 };
    const url = encodeState(state, 'http://localhost:3000/');
    expect(url.startsWith('http://localhost:3000/#s=')).toBe(true);
    expect(decodeState(new URL(url).hash)).toEqual(state);
  });

  it('carries only what differs from the default', () => {
    const url = encodeState({ ...initialState, accent: '#1c7ed6' });
    const payload = JSON.parse(atob(url.split('#s=')[1]!.replace(/-/g, '+').replace(/_/g, '/')));
    expect(Object.keys(payload)).toEqual(['accent']);
  });

  it('keeps the base path and replaces an old hash', () => {
    const url = encodeState({ ...initialState, scheme: 'dark' }, 'http://localhost:3000/#s=stale');
    expect(url.split('#s=')).toHaveLength(2);
    expect(url).toContain('http://localhost:3000/#s=');
  });

  it('returns null for a link that is not a theme, rather than half a theme', () => {
    expect(decodeState('')).toBeNull();
    expect(decodeState('#s=not-base64-json')).toBeNull();
    expect(decodeState('#s=' + btoa('{"accent":"red"}').replace(/=+$/, ''))).toBeNull();
    // A newer studio may add keys: an unknown key is ignored, not fatal.
    expect(decodeState('#s=' + btoa('{"accent":"#1c7ed6","futureKey":1}').replace(/=+$/, ''))).toMatchObject({
      accent: '#1c7ed6',
    });
  });

  it('carries the neutral-chroma facet, including its zero', () => {
    for (const value of [0, 0.5, 1]) {
      const url = encodeState({ ...initialState, neutralChroma: value });
      expect(decodeState(url)?.neutralChroma).toBe(value);
    }
    // 0 is a real value (a true grey); the palette's own cast is the default and does not travel.
    expect(encodeState({ ...initialState })).not.toContain('neutralChroma');
    expect(decodeState(encodeState({ ...initialState, neutralChroma: 1 }))?.neutralChroma).toBe(1);
    expect(decodeState('#s=' + btoa('{"neutralChroma":1.4}').replace(/=+$/, ''))).toBeNull();
  });

  it('carries per-role family overrides, and drops a role this build does not have', () => {
    const roles = { 'display-lg': '"Newsreader", Georgia, serif', 'body-md': '"Literata", Georgia, serif' };
    const url = encodeState({ ...initialState, roles });
    expect(decodeState(url)?.roles).toEqual(roles);
    // A default theme carries no `roles` key at all: the record is only compared by its keys.
    expect(encodeState({ ...initialState })).not.toContain('roles');
    const unknown = '#s=' + btoa(JSON.stringify({ roles: { 'display-lgg': 'serif', 'body-md': 'serif' } })).replace(/=+$/, '');
    expect(decodeState(unknown)?.roles).toEqual({ 'body-md': 'serif' });
  });

  it('rejects a scale that cannot be rendered', () => {
    expect(decodeState('#s=' + btoa('{"scale":-1}').replace(/=+$/, ''))).toBeNull();
    expect(decodeState('#s=' + btoa('{"scheme":"purple"}').replace(/=+$/, ''))).toBeNull();
  });
});
