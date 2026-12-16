import type { ReactNode } from 'react';
import { useLocation } from '@docusaurus/router';

/**
 * The mark, set as type.
 *
 * Not a drawing of an octopus — this is the drawing, sampled: the engraving read as density, dark ink to dense
 * characters, 74 columns wide. That is why it has the mark's own proportions instead of an ASCII artist's idea of
 * one, and why it can sit under a page at ten percent without becoming a second logo.
 *
 * It is printed, not written: fixed in the corner, behind everything, invisible to the pointer and to a screen
 * reader. The Studio excludes itself — an application filling the viewport does not need a watermark under it.
 */
const OCTOPUS = [
  '                              ·   .                   :---·',
  '                            .-*--+·.·                +#*++*=',
  '                        .---**---=*-=-..            -#**=-*=     :==-:·',
  '                    ·:--==::*+****=*+:-*+:·        :++*:        -=*=·:-:::',
  '                  -*+=:-**-+#*++#%**%*=---==::·....·=**         .:::···-+-',
  '                 +*++==--+*=*-*#*%#-**#+---=+====-::::·.::::----===++*+=.',
  '                **+++**+=++#####***+++**#*=::-++==-+**####**#*=+=-:··.',
  '                =*#*#*##*%#%*:=+##*+-+**##**==::-***##*++=-:·',
  '      .·.         :=*#%%#*+--*#*##==-==-=++***++-::-=-·.',
  '    -*+--=:      .·=-:=###**##+++-::--=+·-+*++*++==+=-::·::·.',
  '   -+#=-++=    .·::·:·····:···.::-==**@*      -+*#*#***+=-----=--:.',
  '   ·*-=+*+::=++++++=+:=.-. : .:.-:·+=+-          .:-=+**#####%*****=··.',
  '    ·===--+*+-·....::+=*+*+*:=+.=+.=·                     .·::---:=#*·::',
  '  .-· :+**-.             .··-:::·.                                ·++::-',
  '.-++-=-:.                                                 :++=   ·--:-=',
  ' ..                                                       =+**-:::-==-',
  '                                                           :=====-:.',
];

export default function Root({ children }: { children: ReactNode }): ReactNode {
  const { pathname } = useLocation();
  const isStudio = /\/studio\/?$/.test(pathname);
  return (
    <>
      {children}
      {!isStudio && (
        <pre className='rdk-ascii' aria-hidden='true'>
          {OCTOPUS.join('\n')}
        </pre>
      )}
    </>
  );
}
