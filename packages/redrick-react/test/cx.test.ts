import { describe, expect, it } from 'vitest';
import { cx } from '../src/lib/cx.ts';

describe('cx', () => {
  it('joins truthy class names', () => expect(cx('a', 'b')).toBe('a b'));
  it('drops falsey values', () => expect(cx('a', false, null, undefined, '')).toBe('a'));
});
