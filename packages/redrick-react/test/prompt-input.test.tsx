import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PromptInput } from '../src/components/prompt-input/prompt-input.tsx';

const noop = () => {};

describe('PromptInput', () => {
  it('starts at rows lines tall, one line being the send button height', () => {
    const { container, rerender } = render(
      <PromptInput
        label='Message'
        rows={3}
        onSubmit={noop}
      />,
    );
    const field = container.querySelector('.rdk-prompt__textarea') as HTMLTextAreaElement;
    expect(field.style.blockSize).toBe('78px'); // 3 × 24 + 6
    expect(field).toHaveAttribute('rows', '3');

    rerender(
      <PromptInput
        label='Message'
        rows={1}
        onSubmit={noop}
      />,
    );
    expect(field.style.blockSize).toBe('30px'); // 1 × 24 + 6, the 30px send button
  });

  it('never caps the field below the rows it starts at', () => {
    const { container } = render(
      <PromptInput
        label='Message'
        rows={5}
        maxRows={2}
        onSubmit={noop}
      />,
    );
    const field = container.querySelector('.rdk-prompt__textarea') as HTMLTextAreaElement;
    expect(field.style.blockSize).toBe('126px'); // 5 × 24 + 6, not 2 × 24 + 6
  });
});
