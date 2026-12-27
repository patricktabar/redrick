import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpeechInput } from '../src/components/speech-input/speech-input.tsx';

describe('SpeechInput', () => {
  it('draws a microphone mark in the button, hidden from a screen reader', () => {
    const { container } = render(<SpeechInput />);
    const mic = container.querySelector('.rdk-speech__mic');
    expect(mic).toBeTruthy();
    expect(mic?.querySelector('svg')).toBeTruthy();
    expect(mic?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.rdk-speech__button')).toHaveAttribute('aria-label', 'Dictate');
  });

  it('scales the mark with the button size', () => {
    const { container, rerender } = render(<SpeechInput size='sm' />);
    expect(container.querySelector('.rdk-speech__mic svg')).toHaveAttribute('data-size', 'sm');
    rerender(<SpeechInput size='md' />);
    expect(container.querySelector('.rdk-speech__mic svg')).toHaveAttribute('data-size', 'md');
  });
});
