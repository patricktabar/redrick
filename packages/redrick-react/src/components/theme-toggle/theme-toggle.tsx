import { Button as RACButton, type ButtonProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import { useTheme, type ThemeScheme } from '../../lib/theme.ts';
import './theme-toggle.css';

export interface ThemeToggleProps extends Omit<ButtonProps, 'children' | 'onPress'> {
  /**
   * Where the choice is stored. Required: a multi-tenant app namespaces it (`franco.theme.scheme`), and a
   * component that picks a global key collides with the next one that does.
   */
  storageKey: string;
  /** The attribute the theme's dark block is keyed on. */
  attribute?: string;
  size?: ControlSize;
  /**
   * The words for the three states and the three next actions, so the control speaks the product's language.
   * Defaults are English; the consumer passes Italian, and the button announces both.
   */
  labels?: {
    light: string;
    dark: string;
    system: string;
    nextLight: string;
    nextDark: string;
    nextSystem: string;
  };
}

const DEFAULT_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  nextLight: 'Switch to light',
  nextDark: 'Switch to dark',
  nextSystem: 'Follow the system',
};

/** light → dark → system → light: the order every consumer ships, and the one users expect. */
const NEXT: Record<ThemeScheme, ThemeScheme> = { light: 'dark', dark: 'system', system: 'light' };

/**
 * The three-state scheme control. It owns the cycle and the announcement; the icon set is the consumer's,
 * and the theme itself comes from the runtime, so this is the only place the order is written down.
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { className, storageKey, attribute, size = 'md', labels = DEFAULT_LABELS, ...props },
  ref,
) {
  const { choice, setChoice } = useTheme({ storageKey, attribute });
  const next = NEXT[choice];

  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-theme-toggle', typeof className === 'function' ? className(renderProps) : className)
      }
      data-state={choice}
      data-size={size}
      // Both halves are announced: what it is now, and what pressing it does. A glyph alone says neither.
      aria-label={`${labels[choice]}. ${labels[`next${next[0]!.toUpperCase()}${next.slice(1)}` as 'nextLight']}`}
      onPress={() => setChoice(next)}
      {...props}
    >
      <span
        className='rdk-theme-toggle__icon'
        aria-hidden='true'
        data-state={choice}
      />
      <span className='rdk-theme-toggle__label'>{labels[choice]}</span>
    </RACButton>
  );
});
