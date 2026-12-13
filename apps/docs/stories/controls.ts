import type { ArgTypes } from '@storybook/react';

/**
 * A prop's allowed values, exported by the component itself.
 *
 * The union type and the story must not both own the list: `export const BADGE_TONES = [...] as const` and
 * `type BadgeTone = (typeof BADGE_TONES)[number]` make the component the source of truth, and the story
 * imports the same array for its control. A value added to the component then appears in the select on the
 * next build, and a value removed from it cannot survive in a hand-written copy.
 */
export type Vocabulary = readonly string[];

export type ControlName =
  'select' | 'inline-radio' | 'radio' | 'multi-select' | 'boolean' | 'text' | 'number' | 'color';

export interface ControlOptions {
  /** The allowed values. With no `control`, this renders a select. */
  options?: Vocabulary;
  /** The control to render. Inferred from `options` (select) or `type` (text/number/boolean) otherwise. */
  control?: ControlName;
  /** One sentence under the control, for the props whose name does not say everything. */
  description?: string;
  /**
   * The type cell in the docs table, for props with no value list: `ReactNode`, `(value: string) => void`,
   * `number`. A plain `string`, `number` or `boolean` also picks the matching control.
   */
  type?: string;
  min?: number;
  max?: number;
  step?: number;
}

export type ControlSpec = Vocabulary | ControlOptions;

const NUMERIC_TYPES = new Set(['number', 'number | undefined']);

/** A compact spec becomes one argTypes entry per prop. */
export function controls(spec: Record<string, ControlSpec>): ArgTypes {
  const argTypes: ArgTypes = {};

  for (const [name, value] of Object.entries(spec)) {
    const isVocabulary = (candidate: ControlSpec): candidate is Vocabulary => Array.isArray(candidate);
    const options = isVocabulary(value) ? value : value.options;
    const settings: ControlOptions = isVocabulary(value) ? {} : value;
    const control = settings.control ?? inferControl(options, settings.type);
    const summary = settings.type ?? (options ? options.join(' | ') : undefined);

    argTypes[name] = {
      ...(control === false
        ? { control: false }
        : {
            control: {
              type: control,
              ...(settings.min === undefined ? {} : { min: settings.min }),
              ...(settings.max === undefined ? {} : { max: settings.max }),
              ...(settings.step === undefined ? {} : { step: settings.step }),
            },
          }),
      ...(options ? { options: [...options] } : {}),
      ...(settings.description ? { description: settings.description } : {}),
      ...(summary ? { table: { type: { summary } } } : {}),
    } as ArgTypes[string];
  }

  return argTypes;
}

function inferControl(options: Vocabulary | undefined, type: string | undefined): ControlName | false {
  if (options) return 'select';
  if (!type) return false;
  if (type === 'boolean') return 'boolean';
  if (NUMERIC_TYPES.has(type)) return 'number';
  if (type === 'string') return 'text';
  return false;
}
