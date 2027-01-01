/**
 * Deterministic Conway avatar generator.
 *
 * Frozen: changing the grid, density, generations or hash changes every existing avatar, so those are
 * versioned in `AVATAR_GENERATOR_VERSION` and never edited in place.
 */
export const AVATAR_PATTERNS = ['life', 'life-mirror', 'life-bloom'] as const;
export type AvatarPattern = (typeof AVATAR_PATTERNS)[number];

export const AVATAR_GRID_SIZE = 11;
export const AVATAR_GENERATOR_VERSION = 1;

const PATTERN_CONFIG: Record<AvatarPattern, { mirror: boolean; density: number; generations: number }> = {
  life: { mirror: false, density: 0.36, generations: 8 },
  'life-mirror': { mirror: true, density: 0.42, generations: 8 },
  'life-bloom': { mirror: true, density: 0.52, generations: 6 },
};

/** FNV-1a over the UTF-16 code units of the normalised seed. Same input, same number, everywhere. */
function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1) >>> 0;
    value = (value + Math.imul(value ^ (value >>> 7), value | 61)) >>> 0;
    value ^= value >>> 14;
    return (value >>> 0) / 4294967296;
  };
}

function step(grid: boolean[][]): boolean[][] {
  const size = grid.length;
  const next = grid.map((row) => row.map(() => false));
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let neighbours = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          if (grid[(y + dy + size) % size]![(x + dx + size) % size]!) neighbours += 1;
        }
      }
      next[y]![x]! = neighbours === 3 || (grid[y]![x]! && neighbours === 2);
    }
  }
  return next;
}

/** Trim the empty border and centre the surviving pattern so every glyph uses the circle. */
function centre(grid: boolean[][]): boolean[][] {
  const size = grid.length;
  let minX = size;
  let maxX = -1;
  let minY = size;
  let maxY = -1;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!grid[y]![x]!) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return grid;
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const out = grid.map((row) => row.map(() => false));
  const offsetX = Math.floor((size - width) / 2);
  const offsetY = Math.floor((size - height) / 2);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      out[offsetY + y]![offsetX + x]! = grid[minY + y]![minX + x]!;
    }
  }
  return out;
}

export function generateAvatarGrid(seed: string, pattern: AvatarPattern = 'life-mirror'): boolean[][] {
  const normalized = seed.trim().toLowerCase();
  const config = PATTERN_CONFIG[pattern];
  const size = AVATAR_GRID_SIZE;
  const maxLive = Math.floor(size * size * 0.65);
  let grid = Array.from({ length: size }, () => Array.from({ length: size }, () => false));

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const random = mulberry32(hashSeed(`${AVATAR_GENERATOR_VERSION}:${pattern}:${attempt}:${normalized}`));
    grid = Array.from({ length: size }, () => Array.from({ length: size }, () => false));
    if (config.mirror) {
      const half = Math.ceil(size / 2);
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < half; x += 1) {
          const alive = random() < config.density;
          grid[y]![x]! = alive;
          grid[y]![size - 1 - x]! = alive;
        }
      }
    } else {
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) grid[y]![x]! = random() < config.density;
      }
    }
    for (let generation = 0; generation < config.generations; generation += 1) grid = step(grid);
    const live = grid.reduce((total, row) => total + row.filter(Boolean).length, 0);
    if (live >= 12 && live <= maxLive) return centre(grid);
  }
  return centre(grid);
}