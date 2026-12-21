import { render } from '@testing-library/react';
import { TokenFieldValue } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { ComboBox } from '../src/components/combo-box/combo-box.tsx';
import { PinInput } from '../src/components/pin-input/pin-input.tsx';
import { TagsInput } from '../src/components/tags-input/tags-input.tsx';
import { TextField } from '../src/components/text-field/text-field.tsx';
import { TokenField } from '../src/components/token-field/token-field.tsx';

/**
 * #327. The marker is a contract with an app that keeps a global `:focus-visible` outline: with it, the app can exclude
 * Redrick by attribute (`:not([data-rdk-focus])`) instead of naming `.rdk-*` classes — the rule both sides hold. These tests
 * are the contract's teeth: a compound control that stops marking its wrapper is a regression a screenshot cannot show.
 */
describe('data-rdk-focus', () => {
  it('marks the text field group as the owner of the ring, and the control as the part inside it', () => {
    const { container } = render(
      <TextField.Root>
        <TextField.Label>Email</TextField.Label>
        <TextField.Group>
          <TextField.Control type='email' />
        </TextField.Group>
      </TextField.Root>,
    );
    expect(container.querySelectorAll('[data-rdk-focus="container"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-rdk-focus="control"]').length).toBeGreaterThan(0);
  });

  it('marks the combobox group, and both the input and the toggle as controls', () => {
    const { container } = render(
      <ComboBox.Root>
        <ComboBox.Label>City</ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
      </ComboBox.Root>,
    );
    const containerPart = container.querySelector('[data-rdk-focus="container"]');
    expect(containerPart?.getAttribute('data-rdk-part')).toContain('combobox__group');
    const controls = [...container.querySelectorAll('[data-rdk-focus="control"]')].map((node) =>
      node.getAttribute('data-rdk-part'),
    );
    expect(controls.some((name) => name?.includes('combobox__input'))).toBe(true);
    expect(controls.some((name) => name?.includes('combobox__toggle'))).toBe(true);
  });

  it('marks the tags input frame as a container and its entry as a control', () => {
    const { container } = render(<TagsInput aria-label='Categories' />);
    expect(container.querySelectorAll('[data-rdk-focus="container"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-rdk-focus="control"]')).toHaveLength(1);
  });

  it('marks the pin frame as a container and its input as a control', () => {
    const { container } = render(<PinInput aria-label='Code' length={4} />);
    expect(container.querySelectorAll('[data-rdk-focus="container"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-rdk-focus="control"]')).toHaveLength(1);
  });

  it('marks the token field input shell as a container: it draws the ring for the tokens inside it', () => {
    const { container } = render(
      <TokenField.Root
        aria-label='Recipients'
        defaultValue={new TokenFieldValue([{ type: 'token' as const, text: 'ana' }])}
      >
        <TokenField.Label>Recipients</TokenField.Label>
        <TokenField.Input>
          {(segment) => (segment.type === 'token' ? <TokenField.Token>{segment.text}</TokenField.Token> : <span>{segment.text}</span>)}
        </TokenField.Input>
      </TokenField.Root>,
    );
    expect(container.querySelectorAll('[data-rdk-focus="container"]')).toHaveLength(1);
  });

  it('states the winner in the shipped stylesheet', async () => {
    // The marker alone leaves the app guessing; the rule that the container wins has to exist in the bundle a consumer imports.
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(process.cwd(), 'dist/styles/focus-ownership.css'), 'utf8');
    // styles.css keeps its @imports; the rule ships in this file and in the aggregate import a consumer uses.
    expect(css).toContain("[data-rdk-focus='container'] [data-rdk-focus='control']:focus-visible");
  });
});
