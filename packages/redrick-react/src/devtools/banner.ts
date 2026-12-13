/**
 * The console watermark: an octopus, the version of the package actually running, and the repository.
 *
 * The art is generated from a photograph by `tools/image-to-ascii.mjs` — cropped to the subject's bounding
 * box, thresholded to a silhouette, then mapped onto ` ░▒▓█`. It is not drawn by hand: hand-drawn octopuses
 * read as snowmen, and a silhouette reads at 10px where detail does not.
 *
 * Rules this module keeps, each for a reason measured in a rendered draft:
 *  - the art carries no colour, so it inherits the console's own ink and is readable on a light or a dark
 *    devtools theme;
 *  - the accent is chosen per scheme, because one red fails one of the two;
 *  - the version is injected at build time, never typed, so the banner cannot lie after a bump;
 *  - nothing is printed unless the app asks for it.
 */

export const OCTOPUS = String.raw`
                                                            ░░     ▓▒░░                                     ░▓█████▓▒
                                                            █████████████▒                                ░████▓▓█████▓
                                                     ░  ░▒▓██░░▓▓▒█████████                              ░██▒░▒▓▓▓▓▓▓███
                                                  ░▒▓██████░░░▒▓▓░ ▒███████▓░                            █▒   ▓▒░▒▓▓▓░██▒
                                              ▒▓████████▒░ ▒███████▓░▓████████▓▒                        ░█▒ ▒░  ▒▓▒░█▒██░        ░▒▓████████▓▒░
                                         ▒▒▒████████████▓░ ███▓█████▒▓███████████▓▓░                    █▓ ▒█▒  ████▓▒▓░        ▓███████████████▓▒
                                        ▒████████████████████░░ ▒▒▒███████████▓▓██████▓               ░██▓▒██▓▒  ░░            ▒███▓▒▒▓▓ ▒████████▓
                                      ▒███████▓██▓▓▓███▒   ░▒▓█▒█▓░▒▓██▒░█████▓▒▒████████▓▒░        ▒▓██████▓▓▒                 ░▓██████░▒█████████▓
                                     ███████████▒ ▓▓██▓█   ▓▒▓▓▓▓  ░██▓▒  ░████████████████████▓▓███████████▓▒░                    ░▒▓▓▓███████████▓
                                   ░█▓▒▓▒░███████░ ▓▓█░ ██░▓▒▒░░░   ░░▓▓    ░▒███████████████████████████▓▒░▒          ░░░▒▒▒▓▓▓██████████████████▓░
                                 ░██▓ ░▓░▒███████▓▒  ▓█▒▒░██▒ ▒░░     ██░ ░░  ▓████████████████████████████▓▓▓▓▓▓▓███████████████████████████▓██▒▒
                                 ▒████████▒▒▒▓██████▒░░█░ ██▓░░  ▒   ▓███░░█░░▓▒▓▓██████▓▓███████████████████████████████████████████▓█▓░█▓░▒▓ ▒
                                ▓█▒██▓▓██▓▓▒▒██████████▓█▒     ▒█░░▓█▓████▒ ░░█▒▒░▒███████▓▓██████████████████████████████████▓▓█░░█▓ ▒▒  ░
                               ▓█████▓▓█▓▒░▒▒▓▓████████▓ ▒  ░ ▓█▓░▓▓▒ ░▒███▓░░▒░▒▓▒▒▒▓███████▒▓██████▓░░░░░▒▒▓▓▓▓▓▓▓▓█▓░░░  ██ ░▒
                               ░████▒▒█▓░░▒▓  ░████████▒  ░░  ██▓░░░▓▒▓████▓▓▒▓   ░░░▒▓▓██████▓▓▓▓▓███░       ▒░      ▒  ░  ░
                                ▓██▓▓▓█████▒░▒▒▓█▓▓█▓▒   ░░ ▒██▓▒▓▒▒███████▓▓▒▒▒█▒▒░▒▒▓▒▓▓▓███████▓▒▒███▒░    ▒░  ░
                                  ░██████▓▒░▓█▒▒░░   ░░░▒▒▒░█▓█▓▓█▒ ▓███████▓██▒▓▓▓█▓▓▓▒░▒░░▓██████████████▓░
          ░▓██████▓░                ▒░▒▓▓▓▓▓▓▒░░░░▒▓████▓▓██▓░███▒▒▓█████████████████████▓▒▒▓░░▒███████████████▓▒░
        ░▓██████████▓░              ░▒▓▓▓▓▓▓▒▓██████▓▓▓▒░█▓▓▓████▓▓████████████████▓▓▓▓▓█████▓█▓█▓▓▓████████████████▓▒▒░
       ░▓█▓ ▓▓░░░ ░▒██           ░▓█████▓██░  ░░▒▒▒░▒█████▒████████████████▓▓▒░░  ░▒▒░     ░░▒▒▓▓▓████▓▒▓█████████████████▓▒░░
      ░▒▒█ ░█ ▒▒░░  ██           ▓████████▓▓███████████▓▓▓▒▓█████████████▓▒░        ░▓▓           ░▒▒░░▒▓▓██████████████████████▓▓█▒░▒
      ░░▒█▓▓█ ▒▓░░▒▓▓░    ░▒▓▓██████████████████████████████████████████████▒ ▒░                 ▒░ ░▒░ ▓▓█▒▒▓█████████████████████████▓█░
      ░░░█████▒▒▒▒▒░  ░▒▓████████████▓███████████████████████████████████████░                       ▓░ ░██▒▒▓█▓▓▒██▓▓▓████▓▒▓█████████████▓
       ▒▒███████▓███████▓▒▒▒▒████░▒█░▓█▓▓█████████████████████████████████▓██▒                           ░▒   ▒░  ░   ░   ░░▒▓██▓▓░░█▓███████▓
        ▒▒████████████▒  ▓▓█▓▓▓▒▓▒█▓▒██ ▓█▒░▒█▓▓▒▓███▓▒████▓▓██████████▓██▓░                                                    ▒▓██▓░░▓██████▓
          ░▒▓█▓▓████░ ░▒▓▒░          ░░░██░▒██  ▒█░ ░▒░▒▓██░ ████░▒███░ ▓░                                                         ▒██▓▒▓█████▓░
       ▒▓    ░▒▓██▒  ▒░░                   ░░▒ ▒▓█░ ▒▓▓  ░▓▓░ ░▒▒  ░░                                                                ██████████▓
    ░▓██  ░▒▓███▒   ░                                    ░░░░                                                                        █████████▓▒
  ░▓███▓▓████▓░                                                                                                      ▒▓██▓▓░        ▓█████████▓░
▒██████▓▓▒▒                                                                                                        ░███▓▒░▒█▓     ▒██████████▓▒
▓▓▒▒░                                                                                                              ▒██░░█░░█▓ ░▒▓██████████▓▒░
                                                                                                                    ▓██▒░▒▒░▓███████████▓▓░░
                                                                                                                     ▒██████████████▓█▒▒
                                                                                                                       ░▓▓█████▓▓▒▒░
`;

export interface BannerOptions {
  /** Injected by the build (e.g. define: { __REDRICK_VERSION__ }). Falls back to 'dev'. */
  version?: string;
  /** Where the link points. */
  repository?: string;
  /** The object to print to. Defaults to the global console. */
  target?: Pick<Console, 'log'>;
}

const ACCENT_LIGHT = '#b3232d';
const ACCENT_DARK = '#ff7b7b';

function accentFor(scheme: 'light' | 'dark'): string {
  return scheme === 'dark' ? ACCENT_DARK : ACCENT_LIGHT;
}

function currentScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Prints the watermark. Call it from the app, once, where it makes sense — a design system should not write
 * to the console of an application that did not ask for it.
 */
export function printBanner(options: BannerOptions = {}): () => void {
  const version = options.version ?? (typeof __REDRICK_VERSION__ === 'string' ? __REDRICK_VERSION__ : 'dev');
  const repository = options.repository ?? 'github.com/patricktabar/redrick';
  const target = options.target ?? console;

  const render = (scheme: 'light' | 'dark') => {
    const accent = accentFor(scheme);
    /*
     * On a light console the animal wears the accent: red on white is a mark, and the brand is the only thing
     * the banner has to say. On a dark console it keeps the console's own ink — a saturated red on near-black
     * is heavy, and the silhouette already reads without help.
     */
    const artInk = scheme === 'light' ? accent : 'inherit';
    target.log(
      `%c${OCTOPUS}`,
      `font-family: ui-monospace, monospace; font-size: 10px; line-height: 1; color: ${artInk};`,
    );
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
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => render(query.matches ? 'dark' : 'light');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

declare const __REDRICK_VERSION__: string | undefined;
