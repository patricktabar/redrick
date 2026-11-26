import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from '../src/components/number-field/number-field.tsx';

/**
 * RAC 1.22 does not expose `role="spinbutton"`: the input is `type="text"` with
 * `aria-roledescription="Number field"`, labelled by NumberField.Label. Steppers carry
 * visible `aria-label`s ("Increase" / "Decrease") because their children are glyphs.
 */
const renderField = (onChange?: (v: number) => void) => {
  const utils = render(
    <NumberField.Root
      defaultValue={2}
      minValue={0}
      maxValue={10}
      onChange={onChange}
    >
      <NumberField.Label>Quantity</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment slot='increment'>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>,
  );
  return { ...utils, input: utils.container.querySelector('input') as HTMLInputElement };
};

describe('NumberField', () => {
  it('renders a labelled input described as a number field', () => {
    const { input, container } = renderField();
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('aria-roledescription', 'Number field');
    expect(input).toHaveValue('2');
    expect(container.querySelector('.rdk-field__label')).toHaveTextContent('Quantity');
  });

  it('increments with the stepper button', async () => {
    const onChange = vi.fn();
    const { input, container } = renderField(onChange);
    // RAC points aria-labelledby at the field label, which overrides the aria-label,
    // so query the slot the stepper owns rather than its computed name.
    await userEvent.click(container.querySelector('button[slot="increment"]') as HTMLButtonElement);
    expect(input.value).toBe('3');
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('decrements with the stepper button', async () => {
    const { input, container } = renderField();
    await userEvent.click(container.querySelector('button[slot="decrement"]') as HTMLButtonElement);
    expect(input.value).toBe('1');
  });

  it('accepts typed input', async () => {
    const { input } = renderField();
    await userEvent.clear(input);
    await userEvent.type(input, '7');
    expect(input).toHaveValue('7');
  });

  it('clamps to maxValue on blur', async () => {
    const { input } = renderField();
    await userEvent.clear(input);
    await userEvent.type(input, '99');
    await userEvent.tab();
    expect(Number(input.value)).toBeLessThanOrEqual(10);
  });
});
