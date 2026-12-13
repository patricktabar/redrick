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
 * The wordmark, drawn with the block-letter form the rendered draft settled on. It is stored verbatim: the
 * shapes are the drawing, and re-wrapping or trimming a line changes the letterform.
 */
export const WORDMARK = String.raw`
██████╗ ███████╗██████╗ ██████╗ ██╗ ██████╗██╗  ██╗
██╔══██╗██╔════╝██╔══██╗██╔══██╗██║██╔════╝██║ ██╔╝
██████╔╝█████╗  ██║  ██║██████╔╝██║██║     █████╔╝
██╔══██╗██╔══╝  ██║  ██║██╔══██╗██║██║     ██╔═██╗
██║  ██║███████╗██████╔╝██║  ██║██║╚██████╗██║  ██╗
╚═╝  ╚═╝╚══════╝╚═════╝ ╚═╝  ╚═╝╚═╝ ╚═════╝╚═╝  ╚═╝
`;

/** The decorative glyph. Chosen because console text has no GitHub mark; printed only when a font can draw it. */
const EMOJI = '🐙';

/** A private-use character no font is expected to cover: its width is the platform's tofu box. */
const MISSING_GLYPH = '\uE000';

const EMOJI_FAMILIES = ['"Apple Color Emoji"', '"Segoe UI Emoji"', '"Noto Color Emoji"'];

const ACCENT_LIGHT = '#b3232d';
const ACCENT_DARK = '#ff7b7b';

const REPOSITORY = 'github.com/patricktabar/redrick';

const ART_STYLE =
  'font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 10px; line-height: 1.1; white-space: pre;';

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

    target.log(`%c${WORDMARK}`, ART_STYLE);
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
