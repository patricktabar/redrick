export interface TokenRecord {
  path: string;
  name: string;
  value: string;
  type: string;
}

/** Reads the generated artifact. Requires `pnpm --filter <pkg> build` first. */
export async function loadTokens(): Promise<TokenRecord[]> {
  const { readFile } = await import('node:fs/promises');
  const url = new URL('../dist/tokens.json', import.meta.url);
  return JSON.parse(await readFile(url, 'utf8')) as TokenRecord[];
}

const SEMANTIC_HEADS = new Set([
  'bg',
  'fg',
  'border',
  'accent',
  'focus',
  'tone',
  'shadow',
  'duration',
  'easing',
  'blur',
]);

/** True for semantic/tone paths, false for raw ramp steps and the scale family. */
export function isSemantic(path: string): boolean {
  const [head, second] = path.split('.');
  if (head === 'color') return second !== undefined && SEMANTIC_HEADS.has(second) && !/^\d+$/.test(second);
  return head === 'tone';
}
