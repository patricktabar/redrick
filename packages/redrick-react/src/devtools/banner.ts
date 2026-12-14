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
 * `ART_PALETTE` indexed by the same coverage. One axis alone gives either a silhouette (density, one
 * colour) or noise (colour, flat glyph) — the engraving reads because the letters are the grain and the
 * tints are the light.
 *
 * Stored verbatim: the shapes are the drawing, and re-wrapping a line changes the animal.
 */
export const ART = String.raw`                                                            :+I:::";f[!lI^                                   l-1jr/|{[!.
                                                          . +Zr)f1]{[)xj(){:                               '{uCQmpdq0UYf<'
                                                     l!:I<_tU0*QjvhC|Il[tf(/! .                          ."nQb*&qccYm#q0L} .
                                                 ^:I<t]|rYzQWWaXjnhB&Q}?()]))<.                         . {poW&qqaaaQX#kQQI .         .^",""'
                                             "!~]~[tjrX0zwa#m/+rxx]/ZakY/Lmz1?<)f:..                    .^Xp8*q#bZUnO[q#ZZ,       ^i>+[|ttt/1]]_>;.
                                         >+<]-[-?(YqwmOZLk8&wJZQCLZzX*p00kLu0z]<_-|1iI;"               . rOoMmma#qLcvm*dm?..   . ~{|Okoha*hhbqJr{|r{.
                                      ..l1{)vjjtvrcXYuc-}nuYcZMW&a#*U/CpZfnvzJJwoCt>_/uX!,            .IYOQ*pYQovifnuvx?        'cc|0o#oOj)zfxLZJx)nvI
                                     .I)rzJUvuwbLCZwpz1UM@@#haOZWdqdbaqQa8mz)rQaWMapn)11{{)--i,'   ':+)xrUdpXwkkn.' .  .       . )odvnXYcQ-?uttxt/t(LX
                                   . )YmbY/XOJUJZdoY0cndZB@&JL0mvQW@auLkdohkJ//XL00Zw0Xt(}]<t|}({<<-]?_(LOXzdahk? .             . ,{uULJJnvcr|[{tcLYmU
                                  '"rphpqh#br}fYLO#aQO]o8Oqowwdodo8W8Mawd*8Bo#hXnrxuUqoddmJLXr?+{jxf/jrf~to*Mbo/ ... .",l>___~]}tjrxuuXu/|[]1tnXL0Cqm~
                                .:tXdh&bb*p1fnncCcmao#z]kdacf*Bdbh#M@@*C0k8a#%&pQf}[1jnwpwCQqmLZQJuf{}{[?)n{xXj]+-tj{f}_+1//(f/fffczzXYUYJJQOQ0q00bLi.
                               ..iwmdp0LQLbk*kCYCzjcmbMhzMWrX0pk&#m&&#wcUmhanw#p*mbQQmUjukqcvvvCLmppOqZwm0mCvUXvnuuYXYLUJLOZZO00L0QULLwZOhh0pMqCoX}.
                               ']m&kZwOQXLZZ*qOdzJZLLdOdkL***@@%pZb#qObzuZqh8aoCkh#a0jvnvjzdohpCUufxxutjttttttUmmpkdmmOQQZwwJQUmZOm&hUO&OC&bQqu1~.
                              ^]whkqwqkpQmka*hqJmZqbpdwaM&bo%kh*dk#bQq%WodZCZW#aMhOdhbmO|tjxrQakpwmmCc/k*&8%BBB8#MopookqbMao%ovcMLuLQnv/]]i:... .
                              .;JapQk*kmpo*mp&@*qwdbomaM8B@&x{WmCkMo%a*bcL00qqkc#@WWoobqmXznt}[zQabkkoCYM@@@B%%Wb&&8o88#oW#kdxjj}il....  ..
                              .,xqoh#bkhhdhkooh*Wba%MMWB@MUirkwUq#a&*0poLrQqpaoW*LdbobaqdpbhQYnjt{rq*#adCJpM&#oMdamwJUfj{~I^... ...
          .  ',:" .             ,._zmpoda%kW8##M*8&%@@Mm/>[m8hMaWawa8wwdcnXrZMkrkMddpbdph#LmWovYUuj(jncqddwYf[>i:^....  ...
          ~/rj/fft|?:             '.}zn0b*&%BB%%8#dLJv||XqodL*8mabooaLzwrv0b0XxrXYLOCQwqqkd**ma##LzCf{1[)vQmpd0zj1-I"
        ~LQvQdkhadQur}'.           "<-{/rf([O8*hhhhdwpbo&MZ8#addbOMbjxJUcOzxcjrxt])CLCQO0OOuYUwCObb#dLQ0Ycr}/}}vL0UQ0Xx)+I"     .
     . [p0QM8qj--]cWZz{ .       .')f)fZqqOuY~(q8W##&8*dhdpbomqhobqQu|(|f/ffrcLm*&L]OadbhW*%%MahqY/vLjYLdbkdwOCc|<>]+{jvXzCCcr(<III
    . lwpJb%#[(qqWJu#Zn ' . ..'I,[k0Q000J0dZQ0qqpZ0qOLZ0ZLOdJ/UL)jCQwOJ0kooW8B@@o[.'"/JJX.I-bB#B%Mo#*pdhaZ0UUOmw0UCYnv{1ff|/xLLQJc/1u[?/i .
    ' }dwUZM*(QmLbQZbq!..'>}}|x-X{+v~]v{i||{?)]_-+<+{1)[?)()[{)tf/fnuczJZkadwW8oa) .   '  ..I|LcwWOd*kqbMhdpa*kdwmZQCJ0OO0YYYcznrYCZQf>1t{U+'.
    . ?hhQXmpqQhhbbwui<][c[Y)QdYMC0d]nh-~LUIInJ]<tYr1[1f-:!}]-_(YYztc0mmQwbpYL8Ol..         ....)z0hpBm0*#Z0qkkdwodkwdpbpCQ0k#abkm0zUpqC}_){Yv'.
     .,ChZC(nddhM&WhqZXccwaa#d0bvd%maWddqkquv&cI~jd-<I?mY]_{LQ(+?uLv_?ubU)J&mQu:.               . ..;/vmOJowo8W*ZhBMdM#**M##WaOXOqk*&&kdkJ1](xxu'.
      .:Yhq0CnjcxccvujCkMmqzuY/mjQu/wf/d*LZ&WpwmLMWu?}mM__+^w*x)i{#qx)_maUxfu? .                       ..."i{~/ZOq/ppk*WhBB#8B&BBWkQYwa8W*pj|]jL/,
      ...]0#bkmpw0YcZW*mcmCbJCr/}-]}}||zx(r*czQ@#0Q*B*d*wftO&*+?It%w>?tOpv},.                              ... ... .. I?1?{jt|vvYOLm0Xc0hW%Q)/xL*} .
    ..I1ZQ.IjcqpczJo#CL0mx]... ...    ..I->]rtjZ/v/aacLz&@dQC#WdZOa8dCu[..                                            ..... . . ....' rZpkaaJ|{rwu .
  ..+J0XmI!_1cUcLa8bOLj~. .              .. ...:}{{!]t//[vrur|YQvt-"^..                                               . .  . .      ' }L0mmJcvrjQj .
.'?UQw0LjtvXC0qMMbJj_^ .                           . .....": .... .                                                   _frrxf|~     . ~JOmOX/nJczw_ .
[jjuzXY0mwmkhpLr}!                                                                                                 .'vLJh*M#OX(.'  >xUJXJr/nJccq|..
CbkaaohwJj1-l ....                                                                                                . ~qY0BCO&kJX:-/YLYxtxxYYpYmZ/'.
 i+_>;... ...                                                                                                       ,mZrQ&hph%qLCr())fYqZpmzbu[..
 .....                                                                                                             ..+wpLYJXzr||xcCLmLwubJOt~..
                                                                                                                     .'/LqpwmZLZCQZQqCZr[^...`;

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
export const RAMP = " .'^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

/**
 * Six stops, paper to ink. The light set is the accent family walked down into shadows; the dark set is
 * the reference's lighting — cool teal in the shadows, hot through the body, cream at the highlights —
 * because on a dark console the accent alone has nowhere to go and the art flattens.
 */
export const ART_PALETTE: Record<Scheme, string[]> = {
  light: ['#f6d7bd', '#e8a97f', '#d2694f', '#b3232d', '#7f1620', '#3d0a10'],
  dark: ['#126a78', '#1f8a9a', '#4a6fd4', '#b83a8a', '#e07a2f', '#f7e6c9'],
};

/** The palette index for a glyph: its place on the ramp, quantised to the six stops. */
export function toneIndex(char: string): number | null {
  const index = RAMP.indexOf(char);
  if (char === ' ' || index < 0) return null;
  return Math.min(ART_PALETTE.light.length - 1, Math.round((index / (RAMP.length - 1)) * (ART_PALETTE.light.length - 1)));
}

const REPOSITORY = 'github.com/patricktabar/redrick';

const ART_STYLE =
  'font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 10px; line-height: 0.8; white-space: pre;';

export interface BannerOptions {
  /** Defaults to the version stamped by the build. Passing one is for tests and previews. */
  version?: string;
  /** Where the link points. */
  repository?: string;
  /** The object to print to. Defaults to the global console. */
  target?: Pick<Console, 'log'>;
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

    // One colour per line, not per cell. A cell-accurate tint needs a `%c` per run — several hundred on
    // this drawing — and a console caps the arguments: Firefox prints the surplus styles as literal text
    // under the art, which is what a 716-segment banner looked like. A line's mean density picks its tint
    // from `ART_PALETTE`, so the light still falls down the drawing and the glyphs keep the detail.
    const palette = ART_PALETTE[scheme];
    let template = '';
    const styles: string[] = [];
    let lastStop = -1;
    for (const line of ART.split('\n')) {
      const tones = [...line].map((char) => toneIndex(char)).filter((tone): tone is number => tone !== null);
      if (tones.length === 0) {
        template += `${line}\n`;
        continue;
      }
      const mean = tones.reduce((sum, tone) => sum + tone, 0) / tones.length;
      const stop = Math.min(palette.length - 1, Math.round(mean));
      // Only open a new segment when the tint actually changes: a run of equal-tinted lines is one
      // style, and fewer style arguments is the whole point (see the note above).
      if (stop !== lastStop) {
        template += '%c';
        styles.push(`${ART_STYLE} color: ${palette[stop]};`);
        lastStop = stop;
      }
      template += `${line}\n`;
    }
    // No trailing newline: a console that prints one adds its own blank line under the art.
    target.log(template.replace(/\n$/, ''), ...styles);
    target.log(
      `%c@patricktabar/redrick %cv${version}%c — %c${repository}`,
      'color: inherit;',
      `color: ${accent}; font-weight: 600;`,
      'color: inherit;',
      `color: ${accent};`,
    );
  };

  render(currentScheme());

  // Re-print when the scheme flips, so the accent never sits at the wrong contrast.
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => render(query.matches ? 'dark' : 'light');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
