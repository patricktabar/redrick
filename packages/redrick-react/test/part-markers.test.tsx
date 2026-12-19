import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { Button } from '../src/components/button/index.ts';
import { Card } from '../src/components/card/index.ts';
import { part } from '../src/lib/part.ts';

/**
 * The gate for `data-rdk-part`.
 *
 * The attribute is written by a helper, but a helper is only a convention until something checks the rendered
 * tree: a part added later with a bare `className='rdk-card__…'` compiles, styles and ships, and nobody notices
 * that the marker is missing until someone is debugging in a browser.
 *
 * The rule is the one the issue states, and it is checked structurally rather than by listing selectors: any
 * element whose class list carries an `rdk-` token that is *not* a modifier (`rdk-button--solid` is a state, not
 * a part) must carry `data-rdk-part`, and the value must be that token without the prefix.
 *
 * Families are added to `SWEPT` as the sweep reaches them. A family that is not in the list can still mark its
 * parts — the assertion simply does not visit it yet.
 */
const SWEPT: { family: string; render: () => ReactElement }[] = [
  {
    family: 'button',
    render: () => (
      <Button
        startIcon={<span>+</span>}
        endIcon={<span>→</span>}
      >
        Save
      </Button>
    ),
  },
  {
    family: 'card',
    render: () => (
      <Card href='/orders/42' label='Order 42'>
        <Card.Media>
          <img
            src='/x.png'
            alt=''
          />
        </Card.Media>
        <Card.Header
          eyebrow='Draft'
          title='Order 42'
          description='Three items'
          actions={<button type='button'>⋯</button>}
        />
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>
    ),
  },
];

const isPartToken = (name: string): boolean => /^rdk-[a-z0-9-]+$/.test(name) && !name.includes('--');

describe('every part says which part it is', () => {
  it('the helper emits the class and the marker from one token', () => {
    expect(part('rdk-card__header')).toEqual({ className: 'rdk-card__header', 'data-rdk-part': 'card__header' });
    expect(part('rdk-card', 'mine')).toEqual({ className: 'rdk-card mine', 'data-rdk-part': 'card' });
  });

  it.each(SWEPT)('$family: no part is marked with a class alone', ({ family, render: view }) => {
    const { container } = render(view());
    const unmarked: string[] = [];

    for (const element of container.querySelectorAll<HTMLElement>('*')) {
      const tokens = [...element.classList].filter(isPartToken);
      if (!tokens.length) continue;

      const marked = element.getAttribute('data-rdk-part');
      if (!marked) {
        unmarked.push(`${tokens.join(' ')} <${element.tagName.toLowerCase()}>`);
        continue;
      }
      // The value has to name a token the element actually carries; a marker pointing at another family is a
      // marker that lies about the element.
      expect(tokens.map((token) => token.replace(/^rdk-/, ''))).toContain(marked);
      expect(marked.startsWith(family)).toBe(true);
    }

    expect(unmarked, `unmarked parts in ${family}`).toEqual([]);
  });
});
