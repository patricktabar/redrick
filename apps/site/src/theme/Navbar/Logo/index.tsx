import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * The mark, and the word.
 *
 * The artwork stays the artwork: the engraved octopus, in its own ink, exactly as the workshop shows it. The
 * brand colour lives in the name instead — `Red` in the accent, `rick` in the deeper red — which is the split
 * Storybook's lockup uses.
 *
 * Two tones need two elements: one `color` cannot be two, and a gradient across a word is a gradient, not a
 * change of ink.
 *
 * It is a **link**. The theme's own logo is an `<Link className='navbar__brand'>`, and swapping it for a `<span>`
 * removed the only way back to the home page from every docs page — a mark that looks like a brand and behaves like
 * a picture. The swap cost more than it changed: the classes are the same, the anchor is what was missing.
 */
export default function NavbarLogo(): ReactNode {
  const home = useBaseUrl('/');
  return (
    <Link className='navbar__brand' to={home} aria-label='Redrick — home'>
      <img className='navbar__logo' src={useBaseUrl('/img/octopus.png')} alt='' width={65} height={30} />
      <b className='navbar__title rdk-wordmark'>
        <span className='rdk-wordmark__red'>Red</span>
        <span className='rdk-wordmark__deep'>rick</span>
      </b>
    </Link>
  );
}
