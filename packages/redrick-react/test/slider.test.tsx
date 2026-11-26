import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Slider } from '../src/components/slider/slider.tsx';

/**
 * RAC renders the focusable control as a visually hidden `input[type=range]` inside the thumb,
 * so the value lives in `value`, not `aria-valuenow`.
 */
const renderSlider = (props: { defaultValue?: number; isDisabled?: boolean } = {}) =>
  render(
    <Slider.Root
      aria-label='Volume'
      defaultValue={40}
      {...props}
    >
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>,
  );

describe('Slider', () => {
  it('renders a range control with the current value', () => {
    renderSlider();
    const el = screen.getByRole('slider') as HTMLInputElement;
    expect(el.tagName).toBe('INPUT');
    expect(el.value).toBe('40');
    expect(el).toHaveAttribute('aria-valuetext', '40');
  });

  it('renders the label and the output readout', () => {
    renderSlider();
    expect(screen.getByText('Volume')).toHaveClass('rdk-slider__label');
    expect(screen.getByText('40')).toHaveClass('rdk-slider__output');
  });

  it('links label, output and control', () => {
    const { container } = renderSlider();
    const input = container.querySelector('input[type="range"]') as HTMLInputElement;
    const label = container.querySelector('.rdk-slider__label') as HTMLElement;
    expect(input.getAttribute('aria-labelledby')).toContain(label.id);
  });

  it('exposes disabled on both root and control', () => {
    const { container } = renderSlider({ isDisabled: true });
    const input = container.querySelector('input[type="range"]') as HTMLInputElement;
    expect(input).toBeDisabled();
    expect(container.firstElementChild).toHaveAttribute('data-disabled');
  });
});
