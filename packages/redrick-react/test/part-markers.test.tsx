import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { Bubble } from '../src/components/bubble/index.ts';
import { Button } from '../src/components/button/index.ts';
import { Card } from '../src/components/card/index.ts';
import { Checkbox } from '../src/components/checkbox/index.ts';
import { CodeEditor } from '../src/components/code-editor/index.ts';
import { ComboBox } from '../src/components/combo-box/index.ts';
import { DatePicker } from '../src/components/date-picker/index.ts';
import { Grid } from '../src/components/grid/index.ts';
import { Keyboard } from '../src/components/keyboard/index.ts';
import { Pattern, PATTERN_VARIANTS } from '../src/components/pattern/index.ts';
import { Radio, RadioGroup } from '../src/components/radio/index.ts';
import { ScrollArea } from '../src/components/scroll-area/index.ts';
import { SearchField } from '../src/components/search-field/index.ts';
import { Select } from '../src/components/select/index.ts';
import { Separator } from '../src/components/separator/index.ts';
import { ToggleButton } from '../src/components/toggle-button/index.ts';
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
 * a part) must carry `data-rdk-part`, and the value must be one of the tokens that element actually carries.
 *
 * The value does not have to start with the family name — `Keyboard` renders `.rdk-kbd` and `ToggleButton`
 * renders `.rdk-toggle` beside `.rdk-button` — because the marker mirrors the class, and the class is the truth.
 *
 * Families join `SWEPT` as the sweep reaches them. A family that is not in the list can still mark its parts;
 * the assertion simply does not visit it yet.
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
  {
    family: 'scroll-area',
    render: () => (
      <ScrollArea style={{ height: 80 }}>
        <div style={{ height: 400 }}>x</div>
      </ScrollArea>
    ),
  },
  { family: 'checkbox', render: () => <Checkbox>Accept</Checkbox> },
  {
    family: 'radio',
    render: () => (
      <RadioGroup aria-label='Pick one'>
        <Radio value='a'>A</Radio>
      </RadioGroup>
    ),
  },
  { family: 'toggle-button', render: () => <ToggleButton>Bold</ToggleButton> },
  { family: 'bubble', render: () => <Bubble>Hello</Bubble> },
  {
    family: 'code-editor',
    render: () => (
      <CodeEditor
        label='Snippet'
        defaultValue='x = 1'
        height={120}
      />
    ),
  },
  {
    family: 'grid',
    render: () => (
      <Grid columns={2}>
        <div>a</div>
        <div>b</div>
      </Grid>
    ),
  },
  { family: 'keyboard', render: () => <Keyboard>⌘K</Keyboard> },
  { family: 'pattern', render: () => <Pattern variant={PATTERN_VARIANTS[0]} /> },
  {
    family: 'select',
    render: () => (
      <Select.Root>
        <Select.Label>Plan</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            <Select.Item id='solo'>Solo</Select.Item>
          </Select.List>
        </Select.Popover>
      </Select.Root>
    ),
  },
  {
    family: 'combo-box',
    render: () => (
      <ComboBox.Root>
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input placeholder='Start typing' />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            <ComboBox.Item id='a'>Amsterdam</ComboBox.Item>
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    ),
  },
  { family: 'search-field', render: () => <SearchField aria-label='Search' /> },
  {
    family: 'date-picker',
    render: () => (
      <DatePicker.Root>
        <DatePicker.Label>Due date</DatePicker.Label>
        <DatePicker.Group>
          <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
          <DatePicker.Button aria-label='Open calendar' />
        </DatePicker.Group>
      </DatePicker.Root>
    ),
  },
  { family: 'separator', render: () => <Separator /> },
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
    let markedCount = 0;

    for (const element of container.querySelectorAll<HTMLElement>('*')) {
      const tokens = [...element.classList].filter(isPartToken);
      if (!tokens.length) continue;

      const marked = element.getAttribute('data-rdk-part');
      if (!marked) {
        unmarked.push(`${tokens.join(' ')} <${element.tagName.toLowerCase()}>`);
        continue;
      }
      markedCount += 1;
      // The value has to name a token the element actually carries; a marker pointing at another family is a
      // marker that lies about the element.
      expect(tokens.map((token) => token.replace(/^rdk-/, ''))).toContain(marked);
    }

    expect(unmarked, `unmarked parts in ${family}`).toEqual([]);
    expect(markedCount, `${family} rendered no marked part`).toBeGreaterThan(0);
  });
});
