import { render, screen } from '@testing-library/react';
import { TokenFieldValue } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { TokenField } from '../src/components/token-field/token-field.tsx';

const ZWSP = '\u200b';

const renderField = (tokens: string[]) =>
  render(
    <TokenField.Root
      aria-label='Recipients'
      defaultValue={new TokenFieldValue(tokens.map((text) => ({ type: 'token' as const, text })))}
    >
      <TokenField.Label>Recipients</TokenField.Label>
      <TokenField.Input>
        {(segment) =>
          segment.type === 'token' ? <TokenField.Token>{segment.text}</TokenField.Token> : <span>{segment.text}</span>
        }
      </TokenField.Input>
    </TokenField.Root>,
  );

/**
 * RAC's TokenInput render function must return an element and token content comes from the
 * consumer's collection, so this covers the wrapper's contract: the label and the input shell.
 */
describe('TokenField', () => {
  it('renders a labelled token field with its input shell', () => {
    render(
      <TokenField.Root aria-label='Recipients'>
        <TokenField.Label>Recipients</TokenField.Label>
        <TokenField.Input>{() => <></>}</TokenField.Input>
      </TokenField.Root>,
    );
    expect(screen.getByText('Recipients')).toHaveClass('rdk-token-field__label');
    expect(document.querySelector('.rdk-token-field__input')).not.toBeNull();
  });

  /**
   * `token-field.css` gives the trailing caret its slot by margin on the last chip, because the caret at
   * the end of the value lands in the zero-width space *inside* the last token's wrapper — there is no
   * nested `<input>` to hold it. That selector matches nothing the day RAC changes the shape, and a slot
   * that silently stops applying is the bug this test is here to prevent.
   */
  it('keeps the trailing caret slot inside the last token wrapper', () => {
    const { container } = renderField(['ada@example.com', 'grace@example.com']);
    const field = container.querySelector('.rdk-token-field__input')!;

    // No nested input: the contenteditable div is the whole control.
    expect(field.querySelector('input')).toBeNull();

    const wrapper = field.querySelector(':scope > [data-react-aria-token]:last-child');
    expect(wrapper).not.toBeNull();
    expect(wrapper!.textContent).toBe(`${ZWSP}grace@example.com${ZWSP}`);
    expect(wrapper!.querySelector('.rdk-token-field__token')).not.toBeNull();

    // The caret's position is the final text node of the field, and it is the trailing zero-width space.
    const texts = (() => {
      const walker = document.createTreeWalker(field, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue) nodes.push(walker.currentNode as Text);
      return nodes;
    })();
    expect(texts.at(-1)!.nodeValue).toBe(ZWSP);
    expect(wrapper!.contains(texts.at(-1)!)).toBe(true);
  });

  it('applies the caret slot only to the last of several tokens', () => {
    const { container } = renderField(['ada@example.com', 'grace@example.com']);
    const wrappers = [...container.querySelectorAll('.rdk-token-field__input > [data-react-aria-token]')];
    expect(wrappers).toHaveLength(2);
    expect(wrappers.at(-1)!.matches(':last-child')).toBe(true);
    expect(wrappers[0]?.matches(':last-child')).toBe(false);
  });
});
