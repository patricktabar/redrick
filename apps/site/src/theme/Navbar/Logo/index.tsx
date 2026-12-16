import type { ReactNode } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * The mark, in the two brand colours.
 *
 * The engraving is one ink drawing, so no filter can recolour it without flattening the line work. What it can do
 * is act as a stencil: `octopus-mark.png` is the same drawing with its **darkness in the alpha channel** — black
 * everywhere, transparent where the paper was — so the paint falls exactly where the pen was.
 *
 * The first attempt used the artwork's own alpha, and the artwork has none: it is a photograph of an engraving, so
 * the mask was a solid rectangle and the navbar brand was a red blob. A mask needs the drawing, not the rectangle.
 *
 * It is the whole animal, not the head: rendered side by side at navbar size, the silhouette of the octopus reads as
 * an octopus, and a 24px crop of the mantle reads as a red smudge with details in it.
 */
export default function NavbarLogo(): ReactNode {
  const mark = useBaseUrl('/img/octopus-mark.png');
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
