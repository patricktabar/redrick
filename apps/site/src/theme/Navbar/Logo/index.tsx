import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * The brand lockup, from `brand/` — the same file the Brand page and Storybook show. The site is light only
 * (`colorMode.disableSwitch`), so it takes the light lockup; the wordmark is paths in the SVG, not type here.
 *
 * It is a **link**. The theme's own logo is an `<Link className='navbar__brand'>`, and swapping it for a `<span>`
 * removed the only way back to the home page from every docs page — a mark that looks like a brand and behaves like
 * a picture. The swap cost more than it changed: the classes are the same, the anchor is what was missing.
 */
export default function NavbarLogo(): ReactNode {
  const home = useBaseUrl('/');
  return (
    <Link className='navbar__brand' to={home} aria-label='Redrick — home'>
      <img
        className='navbar__lockup'
        src={useBaseUrl('/brand/lockup/redrick-lockup.svg')}
        alt=''
        width={164}
        height={36}
      />
    </Link>
  );
}
