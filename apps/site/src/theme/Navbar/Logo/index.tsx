import type { ReactNode } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * The mark, in the two brand colours.
 *
 * The engraving is one ink drawing, so it cannot be recoloured by a filter that respects its detail. What it can
 * do is act as a mask: the drawing decides where the paint goes, and the paint is the accent ramp — the same
 * gradient the home page uses. Two colours, one mark, and the artwork's own shading comes through because the
 * mask keeps the alpha of the drawing at full strength.
 */
export default function NavbarLogo(): ReactNode {
  const mark = useBaseUrl('/img/octopus-ink.png');
  return (
    <span className='navbar__brand'>
      <span
        className='rdk-mark'
        aria-hidden='true'
        style={{
          maskImage: `url(${mark})`,
          WebkitMaskImage: `url(${mark})`,
        }}
      />
      <b className='navbar__title'>Redrick</b>
    </span>
  );
}
