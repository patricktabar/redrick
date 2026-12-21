import { Button as RACButton, type ButtonProps } from 'react-aria-components';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
   * Defaults are English; the consumer passes Italian, and the button announces both. Every key is optional: a
   * consumer renaming one state keeps the shipped words for the rest.
   */
  labels?: {
    light?: string;
    dark?: string;
    system?: string;
    nextLight?: string;
    nextDark?: string;
    nextSystem?: string;
  };
  /**
   * A glyph per state, replacing the shipped sun, crescent or monitor for that state only. The slot is the
   * control's own box, so a nested `svg` lands at the same size and weight as the built-in; omitted states keep
   * the shipped glyph, so a consumer can swap one without drawing the other two.
   */
  icons?: {
    light?: ReactNode;
    dark?: ReactNode;
    system?: ReactNode;
  };
}

type Labels = Required<NonNullable<ThemeToggleProps['labels']>>;

const DEFAULT_LABELS: Labels = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  nextLight: 'Switch to light',
  nextDark: 'Switch to dark',
  nextSystem: 'Follow the system',
};

/** Which word names the action each state leads to. Spelled out so `aria-label` needs no key juggling. */
const NEXT_LABEL: Record<ThemeScheme, 'nextLight' | 'nextDark' | 'nextSystem'> = {
  light: 'nextLight',
  dark: 'nextDark',
  system: 'nextSystem',
};

/** light → dark → system → light: the order every consumer ships, and the one users expect. */
const NEXT: Record<ThemeScheme, ThemeScheme> = { light: 'dark', dark: 'system', system: 'light' };

/**
 * One glyph family: the kit's 16-unit icon grid, one stroke for all three, one pair of joins, no fill. The
 * weight is written in the units that land on 1.5 CSS px at the 14px the control renders — 1.5 × 16/14 — and it
 * is set once on the <svg>, so no state can drift away from the others.
 */
const STROKE = 1.5 * (16 / 14);

/**
 * All three are inscribed in the same 12-unit box (2…14), drawn for 14px: a 24-unit outline shrunk to a third
 * turns its rays and its stand to mush.
 */
const GLYPHS: Record<ThemeScheme, ReactElement> = {
  /** A circle with eight rays, the rays starting where the disc ends and stopping on the box. */
  light: (
    <>
      <circle
        cx='8'
        cy='8'
        r='3'
      />
      <path d='M14 8h-1.4M2 8h1.4M8 2v1.4M8 14v-1.4M11.253 11.253l.99.99M4.747 4.747l-.99-.99M11.253 4.747l.99-.99M4.747 11.253l-.99.99' />
    </>
  ),
  /**
   * A crescent whose outer arc is the circle the sun's rays end on (r=6), with tips at the box's top and right
   * and the bite cut by the semicircle through them (radius = half their chord). Stroke only: the moon is the
   * band between the two arcs, not a filled disc with a notch.
   */
  dark: <path d='M14 8A6 6 0 1 1 8 2A4.243 4.243 0 0 0 14 8Z' />,
  /** A screen and its stand: 12 units wide like the other two, the height it needs, centred in the box. */
  system: (
    <>
      <rect
        x='2'
        y='2.85'
        width='12'
        height='7.6'
        rx='1.6'
      />
      <path d='M8 10.45v2.7M5.4 13.15h5.2' />
    </>
  ),
};

/**
 * The three-state scheme control. It owns the cycle and the announcement; the glyphs and the words are the
 * consumer's to replace one state at a time, and the theme itself comes from the runtime, so this is the only
 * place the order is written down.
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { className, storageKey, attribute, size = 'md', labels: labelOverrides, icons, ...props },
  ref,
) {
  const { choice, setChoice } = useTheme({ storageKey, attribute });
  const next = NEXT[choice];
  const labels: Labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const customIcon = icons?.[choice];

  return (
    <RACButton
      ref={ref}
      data-rdk-part={markedName('rdk-theme-toggle')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-theme-toggle', typeof className === 'function' ? className(renderProps) : className)
      }
      data-state={choice}
      data-size={size}
      // Both halves are announced: what it is now, and what pressing it does. A glyph alone says neither.
      aria-label={`${labels[choice]}. ${labels[NEXT_LABEL[next]]}`}
      onPress={() => setChoice(next)}
      {...props}
    >
      {customIcon ? (
        // The slot, not the glyph, owns the size: a consumer's icon lands in the same box as the built-in.
        <span
          {...part('rdk-theme-toggle__icon')}
          aria-hidden='true'
        >
          {customIcon}
        </span>
      ) : (
        <svg
          {...part('rdk-theme-toggle__icon')}
          viewBox='0 0 16 16'
          aria-hidden='true'
          focusable='false'
          fill='none'
          stroke='currentColor'
          strokeWidth={STROKE}
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          {GLYPHS[choice]}
        </svg>
      )}
      <span {...part('rdk-theme-toggle__label')}>{labels[choice]}</span>
    </RACButton>
  );
});
