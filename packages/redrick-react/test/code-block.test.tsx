import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeBlock } from '../src/components/code-block/code-block.tsx';

describe('CodeBlock copy button', () => {
  it('puts the icon in the icon slot, so the button gap separates it from the label', () => {
    const { container } = render(
      <CodeBlock
        code='const a = 1;'
        language='ts'
      />,
    );
    const copy = container.querySelector('.rdk-code__copy') as HTMLElement;
    expect(copy).toBeTruthy();
    // `startIcon` renders `__icon` beside `__label`; an icon passed as a child lands inside `__label`, which is
    // not a flex container, and the two touch.
    const content = copy.querySelector('.rdk-button__content') as HTMLElement;
    expect(content.children[0]).toHaveClass('rdk-button__icon');
    expect(content.children[1]).toHaveClass('rdk-button__label');
    expect(content.children[1]?.querySelector('svg')).toBeNull();
    expect(content.children[1]?.textContent).toBe('Copy');
  });
});
