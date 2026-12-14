#!/usr/bin/env node
/**
 * Prints the octopus in a terminal, in 24-bit colour.
 *
 * The browser console caps how many style arguments it will format — that is why the banner merges its
 * tints. A real terminal has no such limit: `\x1b[38;2;r;g;bm` is per run and costs only bytes. So this
 * is the same drawing at full fidelity, for the surface where the drawing can breathe.
 *
 *   node tools/octopus.mjs                 # tints on whatever background the terminal has
 *   node tools/octopus.mjs --bg            # paints the warm black this art was designed on
 *   node tools/octopus.mjs --no-credit     # art only
 */
import { readFileSync } from 'node:fs';

const ART_SOURCE = new URL('../packages/redrick-react/src/devtools/banner.ts', import.meta.url);
const PACKAGE = new URL('../packages/redrick-react/package.json', import.meta.url);

const source = readFileSync(ART_SOURCE, 'utf8');
const art = source.slice(source.indexOf('export const ART = String.raw`') + 'export const ART = String.raw`'.length);
const ART = art.slice(0, art.indexOf('`;'));
const RAMP = " .'^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8B@$";
const VERSION = JSON.parse(readFileSync(PACKAGE, 'utf8')).version;

const args = new Set(process.argv.slice(2));
const paintBackground = args.has('--bg');
const showCredit = !args.has('--no-credit');

const RAMP_END = RAMP.length - 1;

const lines = ART.split('\n');
const columns = Math.max(...lines.map((line) => line.length));
// The block is a rectangle, and how wide the terminal is cannot be trusted: `process.stdout.columns` is
// undefined whenever stdout is not a TTY, which is exactly what happens under a pager, an agent wrapper or
// a pipe. So the fill is done by the terminal itself — `\x1b[K` erases to the end of the line *in the
// current background colour* — and `--width` exists for the terminals that do neither.
const requested = Number(process.argv.find((arg) => arg.startsWith('--width='))?.split('=')[1] ?? 0);
const width = requested || Math.max(columns, process.stdout.columns ?? 0);

/** Warm core, magenta mid, blue edges — density is the light. */
function colour(column, row, density) {
  const dx = (column - columns / 2) / (columns * 0.5);
  const dy = (row - lines.length / 2) / (lines.length * 0.5);
  const distance = Math.min(1, Math.hypot(dx, dy));
  const hue = (35 - 185 * distance ** 1.15 + 360) % 360;
  const saturation = (95 - 25 * distance) / 100;
  const lightness = Math.min(0.92, 0.2 + 0.55 * density ** 0.9);

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const hp = hue / 60;
  const x = chroma * (1 - Math.abs((hp % 2) - 1));
  const [r, g, b] =
    hp < 1 ? [chroma, x, 0]
    : hp < 2 ? [x, chroma, 0]
    : hp < 3 ? [0, chroma, x]
    : hp < 4 ? [0, x, chroma]
    : hp < 5 ? [x, 0, chroma]
    : [chroma, 0, x];
  const m = lightness - chroma / 2;
  return [r, g, b].map((channel) => Math.round((channel + m) * 255));
}

const reset = '\x1b[0m';
// Built from a string: a literal ESC in a regex trips `no-control-regex`, and the escape is data here.
const ESC = String.fromCharCode(27);
// Any CSI sequence, not just colour: `\x1b[K` is three characters the width must not count.
const ANSI = new RegExp(`${ESC}\\[[0-9;]*[A-Za-z]`, 'g');

/**
 * The ground, top to bottom: the cool black the tint field was first drawn against, into the warm black
 * the art belongs on. A flat fill reads as a rectangle pasted over the terminal; a gradient reads as a
 * plate the drawing sits on.
 */
const COOL = [0x06, 0x0a, 0x18];
const WARM = [0x1e, 0x15, 0x0f];
const blend = (row, rows) => {
  const t = rows > 1 ? row / (rows - 1) : 0;
  return COOL.map((channel, index) => Math.round(channel + (WARM[index] - channel) * t));
};
const backgroundFor = (row, rows) =>
  paintBackground ? `\x1b[48;2;${blend(row, rows).join(';')}m` : '';

/** The art, with its tints. One string per row; the ground is added around it below. */
const artRows = lines.map((line, row) => {
  let current = null;
  let text = '';
  for (const [column, char] of [...line].entries()) {
    const index = RAMP.indexOf(char);
    if (char === ' ' || index < 0) {
      text += char;
      continue;
    }
    const [r, g, b] = colour(column, row, index / RAMP_END);
    // Semicolons, not commas: `\x1b[38;2;r;g;bm` is the SGR form, and a comma makes one long colour name.
    const key = `${r};${g};${b}`;
    if (key !== current) {
      text += `\x1b[38;2;${key}m`;
      current = key;
    }
    text += char;
  }
  return text;
});

const creditAnsi = `REDRICK  \x1b[38;2;120;106;96m·  v${VERSION}  ·\x1b[38;2;224;96;63m  github.com/patricktabar/redrick`;

// One column of ground on each side and one row above and below, so the plate never touches the terminal's
// own edge. The right column is the terminal's job — `\x1b[K` fills it.
const PAD = ' ';
const rows = [
  '',
  ...artRows,
  ...(showCredit ? ['', creditAnsi] : []),
  '',
];
const out = rows.map((text, row) => {
  const plain = text.replace(ANSI, '');
  const padding = ' '.repeat(Math.max(0, width - plain.length - 1));
  const body = text || (row === rows.length - 1 && showCredit ? '' : '');
  return `${backgroundFor(row, rows.length)}${PAD}${body}${padding}\x1b[K${reset}`;
});

process.stdout.write(`${out.join('\n')}\n`);
