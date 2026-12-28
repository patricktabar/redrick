/**
 * The console watermark: the REDRICK wordmark, the version of the package actually running, the repository.
 *
 * Four rules, each earned by a render that failed:
 *  - the art carries no colour, so it inherits the console's own ink and is readable on a light and a dark
 *    devtools theme — a fixed white is white-on-white, a fixed black is black-on-black;
 *  - the accent is chosen per scheme (`#b3232d` on light, `#ff7b7b` on dark), because one red fails one of the
 *    two, and it is re-applied when the scheme changes;
 *  - no emoji. The octopus was the candidate for a GitHub mark that console text cannot draw, and the
 *    rendered banner settled it the other way: the line is the wordmark, the version and the URL. The
 *    emoji probe stays exported as a guard for the next time an icon is wanted, but the watermark does not
 *    consult it;
 *  - the version is stamped into `dist/devtools/version.js` by the build, never typed, so the banner cannot
 *    report the previous release after a bump.
 *
 * Nothing here runs on import. The module is printed by `<RedrickProvider banner />` or by calling
 * `printBanner()` — a design system does not write to the console of an app that did not ask.
 */
import { REDRICK_VERSION } from './version.ts';

/**
 * The art: the octopus from the engraved source in `apps/docs/static/img/`, mapped onto a 68-step
 * density ramp at 150 columns and 34 rows, two pixel rows per character averaged, gamma 0.75 so the
 * mid-tones keep the animal's body instead of washing out.
 *
 * Two axes, and both are the drawing: the *glyph* is local ink coverage, the *colour* is a tint from
 * `ART_TINTS` indexed by the same coverage. One axis alone gives either a silhouette (density, one
 * colour) or noise (colour, flat glyph) — the engraving reads because the letters are the grain and the
 * tints are the light.
 *
 * Stored verbatim: the shapes are the drawing, and re-wrapping a line changes the animal.
 */
export const ART = String.raw`                                                            :+I:::^;f]!l;^                                   l-{fj||{]l.
                                                          . +Or)t{]{[)rf()}:                               '{nJLZqpwQUYf>'
                                                     ll:I>_/YQoLfvkC(Il]/t(/! .                          .^nLdoWwvcXZ*qQC} .
                                                 ^:I<t](rXcLMMhzjxhBWL[?)1]))<.                         . {qaMWwwahhLX*kQLI .         .^",""'
                                             "!~]~[/frXQcmh*Z/+jxx]/OabX/LZz1-<)t:..                    .^zq&oq*dOYx0[w*OO,       ^i>+[|t/t/{]?+>;.
                                         i+<]-[-?(Xwwm0OCk&WmUZLJLOzX*qQQbLuQz]<__(1i;;"               . jOa#mma*qCcvZopZ?..   . <{|ObakhohkdwUr}|r{.
                                      ..l{})vjjturcXXuc_}xuXcOMMWh**Y/JqOfxvcJJmaCt>+|nz!,            .IX0LoqYLauifxuux?        'vv|Qo*a0j)cfxCOJr)nv;
                                     .I)jcUYvnwdCCOmqc{U#@@*khOOMpwpdhqLh&Zz1jLhM#hqn){1}{)--i,'   ':~1xjYpqXmbbx.' .  .       . )apvnXXcL-?nttxt|t(Lz
                                   . )YZdX/X0JYUOpaXQvnpZB@WJCQZvLM@huCbpokbJ||XCQQOmQX/([]</|}({<<-]-_)C0Xcphkb? .             . ,{uYCJUxuvj([{tcCXZY
                                  '"jpkpwh*dj}tYL0*hL0]a&Owamwpapa&M&#hmp*&Ba*kznrruUwaddmUCXj-+}frf/fjt~tao#da| ... .",l>___<]}tjrruuXu/(]]1/xzCQCqm~
                                .:tzphWddoq1tnnvJvZao*z]bphvf*Bpbk*#@@oJQk&a*8WqLt[[{fnmqwJLwmLOQUnt}[}[?)n{rzf]+-/f{t[++{/|(t|fffvcczXYYUJL0QQwQQbLi.
                               ..iwZpp0CLLdbobJYJcfvZd#kz#Mrz0qbW*ZWW*wvUZkhxm*qombQQZYfubwcuvuJCZqp0qZmZQZJvYzunnuYXXCUUL0OOOQQCQQYLLmZ0kkQqMwJaX}.
                               ']ZWbOm0LzLOOow0pcJOCCpOpbCo*o@@8qOb*w0bzuZwk&haJbk*hQjvxvjzpakqJUufxrntj/t//t/UZZqbdmZ0QLOmmULYZOOmWkU0W0JWdLwn1~.
                              ^]wkkqmwkqLmbaokwUZOwdqdmh#Wba8bkopb*dQw8MapOJOM*h#h0dkdZ0|/fxjQhbqwmZCc|koW&8BBB&*#opaabwb#ha8avc#LnLQnu/]]i:... .
                              .;UhpQkobmqaoZqW@owmpdaZa#&B@Wx{MZJbMa8hodcCQ0qqbc*@MMaadqZXcxt}[zLhdbbaCX#@@@B88MdWW&a&&*aM*kpxff}il....  ..
                              .,rwak*bbkkpkboahoMda8#MMB@#UirbmUq*hWo0qaCrLqqhoMoCpdadhqpqdkLYnj/}rwo*hpJJq#W#a#paZmJYtf}~I^... ...
          .  ',:" .             ,.+zZpaph8bM&**#o&W8@@#Z/>]Z&k#aMhma&wwdvnXrZ#brb#pdqdpqk*CZMauXYnf)jxcqpdmXf[>!:^....  ...
          </rf/ttt|?:             '.}znQboW8BB88&*dCJv||XqapCo&mhdaoaLzwrvQdQzxrXYC0JQwqqbpooZh#*LzJf}{])vLZqdQzj{-;^
        ~CLvLpbkhpLnr['.           "<-{/jt([0&okkhkpmqdaW#Z&*hppd0#djrUYv0cxvfjxt])JLJLOQ0OnYUmJOdd*pLQ0Xvr}/[}vLQUQQzr1+I"     .
     . ]qQQ#&wf--]cMZz} .       .')f)fZww0uY~(q&M**W&odkpqdaZwkadwLn|((t/ttjcCmoWC]0hddkM*88#akwX/uCfYLpdkpw0Jv(<i]+}juzzJJcr(<III
    . lmqJd8*](wwMUu*Ox ' . ..'I,[bQQ0QQUQpZLQwwpOQq0COQOCOpU/YL1jJQm0U0baaM&B@@a[.'^/UUz.I-bB#B8#o*oppkhZQYYOmmQYCXnu{{tf|/rCCQJc|1n[-/i .
    ' }dwYO#o(LmLdLOdw!..'>}}|r_X{~u<?v}i(|}?1?__+>+}1)[?)(1[})tt|txuvcUObapmM&aa1 .   '  ..I|LcmM0pokwd#kpqhobdwZOQJUQ0OQYXYccxrYJZLti1/{Y+'.
    . ?kkLzZpwQkkddmui<][v[X)LdY#JQd]xh-~CUIInU]<tXj1[1t-:l[]-_(YYztcQZZQmdqXC&0l..         ....1c0hqBmQo*OQwkbdmapbwppdpJLQb*hbkZQcUqwJ}_1{Xu'.
     .,JhOJ)xppkMWMkwOXvvmhh*pQdup8ZhMppwbwnvWcI<fp-<I-ZY]_}LL(+?uCu_-ndU1UWmLu:.               . ..;/uZ0Jamo&MoOkB#p#*oo#**Mh0z0wboWWkpbU{])rrn'.
      .:XhwQCxfcxvvvnfJb#mwcuX/ZfLn/wf/poLOWMqmmC#Mn?[m#__+^mor1i{#wx1+mhUrfn? .                       ..."i{~/Z0w|pqboMkBB*&BWBBMbQYmh&Moqf(?jL/,
      ...?Q*dbZqw0XcOMoZcZJbUJj/}-]}}||cx(rovzQ@*QLoBopowf/0Wo+?I/8w>-t0qv},.                              ... ... .. I?1-{ft(vvX0CZQzcQhM8Q)/rCo[ .
    ..I1OL.IfvwqccUa*CLQZx]... ...    ..I->]rtjO|u|hhvCcW@pQJ*MdZ0h&pCu]..                                            ..... . . ....' jZqbhhU|}rmu .
  ..+U0XZI!_{vUcCh&bOLj~. .              .. ...:[{{!]///[vjuj|XLv/_"^..                                               . .  . .      ' [CQmZJvurjLf .
.'?UQmQLftvzJ0w##dUj+^ .                           . .....": .... .                                                   _trrxf(~     . ~UOm0X/nUvcw_ .
]jfuzzYQZmZbkpCr}l                                                                                                 .'uCJko#*0z(.'  >rYUzJr/nUccw|..
JdbhaakmUf{_l ....                                                                                                . ~wYQBJ0WbJz:-/XCYxtrxXYqYmO/'.
 i++i;... ...                                                                                                       ,ZOrQWkph8wLCr(1)fXqOqZzbn[..
 .....                                                                                                             ..~mqCXUXzj(|xvJCZLmudJ0/~..
                                                                                                                     .'/LwqmZZLOCQOLwCOr[^...`;

/** The decorative glyph. Chosen because console text has no GitHub mark; printed only when a font can draw it. */
const EMOJI = '🐙';

/** A private-use character no font is expected to cover: its width is the platform's tofu box. */
const MISSING_GLYPH = '\uE000';

const EMOJI_FAMILIES = ['"Apple Color Emoji"', '"Segoe UI Emoji"', '"Noto Color Emoji"'];

const ACCENT_LIGHT = '#b3232d';
const ACCENT_DARK = '#ff7b7b';

/**
 * The ramp the art was drawn with, ordered by ink coverage: the index of a glyph *is* its density, so
 * the colour can be derived from the character rather than stored per cell.
 */
export const RAMP = " .'^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8B@$";


/**
 * Nine stops per scheme. The console cannot paint its own ground reliably — Chrome's `%c` background comes
 * out as stripes between lines — so the art is drawn *on* the console's ground: deep reds on a light
 * console, the cold-to-hot field on a dark one.
 */
export const ART_TINTS: Record<Scheme, string[]> = {
  light: ['#cf9076', '#c47b62', '#b8664f', '#ab5342', '#9d4237', '#8d322f', '#7a2629', '#611a20', '#3d0a10'],
  dark: ['#d2a8ff', '#a5d6ff', '#58a6ff', '#39c5cf', '#7ce38b', '#ffd166', '#ffa657', '#ff7a70', '#ff5f87'],
};

/** The palette index for a glyph: its place on the ramp, quantised to the six stops. */
export function toneIndex(char: string): number | null {
  const index = RAMP.indexOf(char);
  if (char === ' ' || index < 0) return null;
  return Math.min(ART_TINTS.light.length - 1, Math.round((index / (RAMP.length - 1)) * (ART_TINTS.light.length - 1)));
}

const REPOSITORY = 'github.com/patricktabar/redrick';

/**
 * A `%` in the text is a format specifier as far as a console is concerned, and it steals a style
 * argument: the glyph that used to carry the densest tone lived there, and a style string printed in the
 * middle of the drawing. Doubling them prints one `%` and costs nothing.
 */
const safe = (text: string) => text.replaceAll('%', '%%');

/**
 * How many style arguments a console will format before it starts printing them as text. Unknown and
 * browser-specific — 716 leaked in Firefox — so this stays well below the observed failure.
 */
const STYLE_BUDGET = 200;

/**
 * Fold runs shorter than `minRun` into the tone before them. A dithered engraving flips tone every two or
 * three cells, which is what makes a per-cell tint cost thousands of style arguments; widening the runs
 * keeps the light where it belongs and drops the count by an order of magnitude.
 */
function mergeShortRuns(levels: (number | null)[], minRun: number): (number | null)[] {
  const merged = [...levels];
  for (let width = 2; width <= minRun; width += 1) {
    let index = 0;
    while (index < merged.length) {
      const start = index;
      while (index + 1 < merged.length && merged[index + 1] === merged[start]) index += 1;
      const length = index - start + 1;
      if (length < width && start > 0 && merged[start] !== null && merged[start - 1] !== null) {
        for (let fill = start; fill <= index; fill += 1) merged[fill] = merged[start - 1] ?? null;
      }
      index += 1;
    }
  }
  return merged;
}

const ART_STYLE =
  'font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 10px; line-height: 0.8; white-space: pre;';

export interface BannerOptions {
  /** The catalogue hint under the watermark: on in development, off when the app prints its own. */
  quietCatalogue?: boolean;
  /** Defaults to the version stamped by the build. Passing one is for tests and previews. */
  version?: string;
  /** Where the link points. */
  repository?: string;
  /**
   * The object to print to. Defaults to the global console, and to `info` rather than `log`: the watermark
   * is a notice, and a console filter that hides verbose logs should still show it.
   */
  target?: Pick<Console, 'info'>;
}

export type Scheme = 'light' | 'dark';

function accentFor(scheme: Scheme): string {
  return scheme === 'dark' ? ACCENT_DARK : ACCENT_LIGHT;
}

function currentScheme(): Scheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Whether the platform has a real emoji font, checked before the octopus is printed.
 *
 * `document.fonts.check('16px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"')` is the obvious
 * test and it is wrong: `check()` passes only if *every* family in the list is available, and Apple Color
 * Emoji exists only on Apple platforms, so the comma list reports "no emoji" on Windows and Linux even when
 * the glyph renders. Each family is asked on its own instead, and the answer is confirmed by measuring a real
 * emoji against a private-use character: a drawn glyph is wider than the tofu box it would otherwise share.
 */
export function emojiSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const fonts = document.fonts;
  if (typeof fonts?.check !== 'function') return false;
  if (!EMOJI_FAMILIES.some((family) => fonts.check(`16px ${family}`))) return false;

  const context = document.createElement('canvas').getContext?.('2d');
  if (!context) return false;
  context.font = `16px ${EMOJI_FAMILIES.join(', ')}, monospace`;
  const emoji = context.measureText(EMOJI).width;
  const tofu = context.measureText(MISSING_GLYPH).width;
  return emoji > 0 && Math.abs(emoji - tofu) > 0.5;
}

/**
 * Prints the watermark. Call it once from the app — a design system should not write to the console of an
 * application that did not ask. Returns the unsubscribe for the scheme listener, for the caller that owns
 * the lifetime.
 */
export function printBanner(options: BannerOptions = {}): () => void {
  const version = options.version ?? REDRICK_VERSION;
  const repository = options.repository ?? REPOSITORY;
  const target = options.target ?? console;

  const render = (scheme: Scheme) => {
    const accent = accentFor(scheme);

    // A tint per glyph run, bounded. Full fidelity is ~1,800 colour changes and a console stops formatting
    // long before that, so short runs collapse into their neighbour and the collapse widens until the
    // message fits STYLE_BUDGET. The glyphs keep every detail; only the colour is merged.
    const palette = ART_TINTS[scheme];
    const rows = ART.split('\n');
    let template = '';
    let styles: string[] = [];

    for (let minRun = 2; minRun <= 24; minRun += 1) {
      template = '';
      styles = [];
      for (const line of rows) {
        const levels = mergeShortRuns(
          [...line].map((char) => {
            const tone = toneIndex(char);
            // Four densities, far apart on the ramp: with a budget of ~200 style arguments, more levels
            // than this spend the budget on changes nobody sees.
            return tone === null ? null : [0, 3, 6, 8][Math.round((tone / 8) * 3)] ?? 0;
          }),
          minRun,
        );
        let run = '';
        let current: number | null = null;
        const flush = () => {
          if (!run) return;
          if (current === null) {
            template += safe(run);
          } else {
            template += `%c${safe(run)}`;
            styles.push(`${ART_STYLE} color: ${palette[current]};`);
          }
          run = '';
        };
        for (const [index, char] of [...line].entries()) {
          // Paper carries the ground: a space has no ink, but without its background the plate has holes.
          const level: number | null = char === ' ' ? current : (levels[index] ?? null);
          if (level !== current) {
            flush();
            current = level;
          }
          run += char;
        }
        flush();
        template += '\n';
      }
      if (styles.length <= STYLE_BUDGET) break;
    }

    // No trailing newline: a console that prints one adds its own blank line under the art.
    target.info(template.replace(/\n$/, ''), ...styles);
    target.info(
      `%c@patricktabar/redrick %cv${version}%c — %c${repository}`,
      'color: inherit;',
      `color: ${accent}; font-weight: 600;`,
      'color: inherit;',
      `color: ${accent};`,
    );

    // The one line a team that never opens the docs will still read. A consumer reported six defects that the
    // catalogue already answered, because nothing in their project said the catalogue existed.
    if (!options.quietCatalogue) {
      target.info(
        `%cWriting Redrick? %cAGENTS.md and the MCP server answer "does this exist" and "how do I use it": ` +
          `%cnpx -y @patricktabar/redrick-agents%c · %cnpx -y @patricktabar/redrick-mcp%c`,
        'color: inherit; opacity: 0.7; font-size: 11px;',
        'color: inherit; opacity: 0.7; font-size: 11px;',
        `color: ${accent}; font-size: 11px; font-family: ui-monospace, monospace;`,
        'color: inherit; opacity: 0.7; font-size: 11px;',
        `color: ${accent}; font-size: 11px; font-family: ui-monospace, monospace;`,
        'color: inherit;',
      );
    }
  };

  render(currentScheme());

  // Re-print when the scheme flips, so the accent never sits at the wrong contrast.
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => render(query.matches ? 'dark' : 'light');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
