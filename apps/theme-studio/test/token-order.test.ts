import { describe, expect, it } from 'vitest';
import { tokenOrder } from '../src/token-order';

describe('token table order', () => {
  it('reads a ramp in the order the stylesheet declares it, not the order strings compare', () => {
    expect(tokenOrder(['neutral-10', 'neutral-2', 'neutral-9', 'neutral-12', 'neutral-1'])).toEqual([
      'neutral-1',
      'neutral-2',
      'neutral-9',
      'neutral-10',
      'neutral-12',
    ]);
  });

  it('keeps the 25/50/75 steps of a spacing scale in place', () => {
    expect(tokenOrder(['space-100', 'space-25', 'space-200', 'space-50', 'space-75'])).toEqual([
      'space-25',
      'space-50',
      'space-75',
      'space-100',
      'space-200',
    ]);
  });

  it('does not reorder a family over one that only shares a prefix', () => {
    expect(tokenOrder(['neutral-2', 'neutral-10', 'neutral-subtle', 'neutral-1'])).toEqual([
      'neutral-1',
      'neutral-2',
      'neutral-10',
      'neutral-subtle',
    ]);
  });
});
