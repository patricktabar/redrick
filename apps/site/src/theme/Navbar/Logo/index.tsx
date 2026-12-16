import type { ReactNode } from 'react';

/**
 * The mark, and the word.
 *
 * The artwork stays the artwork: the engraved octopus, in its own ink, exactly as the workshop shows it. The
 * brand colour lives in the name instead — `Red` in the accent, `rick` in the deeper red — which is the split
 * Storybook's lockup uses.
 *
 * Two tones need two elements: one `color` cannot be two, and a gradient across a word is a gradient, not a
 * change of ink.
 */
export default function NavbarLogo(): ReactNode {
  return (
    <span className='navbar__brand'>
      <img className='navbar__logo' src='/redrick/img/octopus.png' alt='' width={65} height={30} />
      <b className='navbar__title rdk-wordmark'>
        <span className='rdk-wordmark__red'>Red</span>
        <span className='rdk-wordmark__deep'>rick</span>
      </b>
    </span>
  );
}
