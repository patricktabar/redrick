import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TokenField } from '../src/components/token-field/token-field.tsx';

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
});
