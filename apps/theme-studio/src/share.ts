import { initialState, type StudioState } from './theme.ts';
import { TYPE_ROLE_IDS } from '@patricktabar/redrick-themes';

/**
 * A theme in a URL.
 *
 * The studio's output is a CSS block, but what a person wants to send a colleague is the *decision*: these
 * seeds, this scheme, these scales. So the hash carries the state, compactly, and the link opens the studio
 * with it already applied. base64url of JSON, because a hash has to survive being pasted into chat.
 */
const COLORS = ['neutral', 'accent', 'danger', 'success', 'warning'] as const;
const SCALES = ['scale', 'radiusScale', 'fontScale', 'neutralChroma', 'inkTint'] as const;
const FAMILIES = ['sans', 'serif', 'mono'] as const;
const ALL = [...COLORS, 'scheme', ...SCALES, 'accentAlias', ...FAMILIES] as const;

export const SHARE_PREFIX = '#s=';

const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (value: string): string => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

/** Only what differs from the default travels: most links carry two seeds and a scheme. */
export function encodeState(state: StudioState, base = 'http://localhost/'): string {
  const compact: Record<string, unknown> = {};
  for (const field of ALL) {
    if (state[field] !== initialState[field]) compact[field] = state[field];
  }
  // Per-role families are a record, so identity comparison cannot see them: compare their keys.
  if (Object.keys(state.roles).length > 0) compact.roles = state.roles;
  return `${base.replace(/#.*$/, '')}${SHARE_PREFIX}${toBase64Url(JSON.stringify(compact))}`;
}

/**
 * A malformed link returns null rather than a half-applied theme: a link that half-works is worse than one
 * that says it did not work.
 */
export function decodeState(hash: string): StudioState | null {
  const match = hash.match(/(?:^#|[?&#])s=([A-Za-z0-9_-]+)/);
  if (!match) return null;

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(fromBase64Url(match[1]!)) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;

  const next: StudioState = { ...initialState };

  for (const [field, value] of Object.entries(parsed)) {
    if (field === 'scheme') {
      if (value !== 'light' && value !== 'dark') return null;
      next.scheme = value;
      continue;
    }
    if ((COLORS as readonly string[]).includes(field)) {
      if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) return null;
      next[field as (typeof COLORS)[number]] = value;
      continue;
    }
    if ((FAMILIES as readonly string[]).includes(field)) {
      if (typeof value !== 'string' || value.trim() === '') return null;
      next[field as (typeof FAMILIES)[number]] = value;
      continue;
    }
    if (field === 'accentAlias') {
      // A grayscale family's accent pointer: an integer ramp step, never a seed.
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 8 || value > 12) return null;
      next.accentAlias = value;
      continue;
    }
    if (field === 'roles') {
      // A record of role id → stack, validated against the ids the token build ships: a link from a newer
      // studio may name a role this build does not have, and that entry is dropped rather than failing.
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
      const roles: StudioState['roles'] = {};
      for (const [role, stack] of Object.entries(value as Record<string, unknown>)) {
        if (!(TYPE_ROLE_IDS as readonly string[]).includes(role)) continue;
        if (typeof stack !== 'string' || stack.trim() === '') return null;
        roles[role as keyof StudioState['roles']] = stack;
      }
      next.roles = roles;
      continue;
    }
    if ((SCALES as readonly string[]).includes(field)) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return null;
      // Two scales have a meaningful 0: the neutral-chroma multiplier (a true grey) and the ink tint
      // (neutral ink). Every other scale must stay > 0.
      if (field === 'neutralChroma' && (value < 0 || value > 1)) return null;
      if (field === 'inkTint' && (value < 0 || value > 40)) return null;
      if (field !== 'neutralChroma' && field !== 'inkTint' && value <= 0) return null;
      next[field as (typeof SCALES)[number]] = value;
      continue;
    }
    // An unknown key is a link from a newer studio: ignore it rather than fail the whole theme.
  }

  return next;
}
