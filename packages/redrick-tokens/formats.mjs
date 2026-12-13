import { formattedVariables } from 'style-dictionary/utils';
import StyleDictionary from 'style-dictionary';

const valueOf = (t) => t.$value ?? t.value;
const typeOf = (t) => t.$type ?? t.type;

/** dimension groups that respond to a runtime scale multiplier */
const SCALE_GROUP = { space: 'space', radius: 'radius', fontSize: 'font' };

export const hooks = {
  transforms: {
    'rdk/dimension': {
      type: 'value',
      filter: (token) => typeOf(token) === 'dimension' && /^\d/.test(String(valueOf(token))),
      transform: (token) => {
        const group = SCALE_GROUP[token.path[0]];
        return group ? `calc(${valueOf(token)} * var(--rdk-scale-${group}))` : String(valueOf(token));
      },
    },
  },
  formats: {
    'rdk/css': ({ dictionary, options }) => {
      const vars = formattedVariables({ format: 'css', dictionary, outputReferences: true, usesDtcg: true });
      return options.blocks
        .map(({ selector, layer, declarations = [] }) =>
          [
            `@layer ${layer} {`,
            `${selector} {`,
            vars,
            ...declarations.map((declaration) => `  ${declaration};`),
            `}`,
            `}`,
          ].join('\n'),
        )
        .join('\n');
    },
    'rdk/json': ({ dictionary }) =>
      JSON.stringify(
        dictionary.allTokens.map((token) => ({
          path: token.path.join('.'),
          name: `--${token.name}`,
          value: String(valueOf(token)),
          type: String(typeOf(token) ?? ''),
        })),
        null,
        2,
      ),
  },
};

export function config({
  source,
  tokens,
  blocks,
  destination,
  buildPath = 'dist/',
  format = 'rdk/css',
  prefix = 'rdk',
}) {
  return {
    usesDtcg: true,
    hooks,
    ...(tokens ? { tokens } : { source }),
    platforms: {
      css: {
        transformGroup: 'css',
        transforms: ['rdk/dimension'],
        prefix,
        buildPath,
        files: [{ destination, format, options: { blocks } }],
      },
    },
  };
}

export function jsonConfig({ source, tokens, destination, buildPath = 'dist/' }) {
  return {
    usesDtcg: true,
    hooks,
    ...(tokens ? { tokens } : { source }),
    platforms: {
      json: {
        transformGroup: 'css',
        transforms: ['rdk/dimension'],
        prefix: 'rdk',
        buildPath,
        files: [{ destination, format: 'rdk/json' }],
      },
    },
  };
}

export { StyleDictionary };

/** Deep merge token trees; leaves are `{ $value }` objects and replace wholesale. */
export function mergeTokens(base, override) {
  const out = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = out[key];
    const isLeaf = (v) => v && typeof v === 'object' && '$value' in v;
    out[key] = isLeaf(value) || isLeaf(current) ? value : mergeTokens(current ?? {}, value);
  }
  return out;
}
