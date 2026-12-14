/**
 * The octopus, at the top of the rail.
 *
 * Two axes: the glyph is the engraving's density, the tint is position — warm core, magenta mid, blue
 * edges — with density setting the light. It is drawn on the warm black it was made for, in a card of its
 * own, because the same drawing inverted onto a light surface reads as a watercolour (measured, not
 * assumed). The version comes from the package manifest, so the card cannot claim a release that is not
 * the one the studio is built against.
 */
import redrick from '../../../packages/redrick-react/package.json';

const ART = String.raw`                    .'[j{1{],         . [JCUt,    .
                ';>)nLdzvqvu/!;^.    ' ?oaZUkj ''>[)]!,
             .;1ruXQumwbhZZ0uLQ(1iI^ ^+Qqm|t|,. fOdXcXj/
           .^1ppzvpmJoqwhMwohQcUOYv/|1)ckU:l:><+{ncrjn0X
          ''nbO0pQXZppp#koOZkkqQvJO0CYXXvYCLJQ0QZmmqmU}'
         . lwkddhoph#MLmkokLwkahpUvcOdw*&#ohqOX([~I'..
   !{/(>   ';(Ld#W*dLUbahbLXQYCOmpdqCvvJYr{+;   ....
' ?mkcJw} ^"-uCCvwbdqpm0CccLZanrZYwhwZqwCXxnnnj|[~i:
' jwCqa0{jYLQJzuj|)}1?1(vuLmpLl...'+u0pdbhkbbwpZOwJ||~
 ."vO0ULqmXj|/xYZmqZquZxYUuv_'.    . . ">})/uXJL0Xq*fz-
^)CffOpU]:..  . ,l+-]|1j1_"..           ..''~}~^ ,UOuU[
uJYr(_'..                .               ' }mkkt)uzJ0t..
.'. ..                                    .,jLQUJJz)l`;

const RAMP = " .'^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8B@$";
const STOPS = RAMP.length - 1;
const LINES = ART.split('\n');
const COLUMNS = Math.max(...LINES.map((line) => line.length));

function tint(column: number, row: number, density: number): string {
  const dx = (column - COLUMNS / 2) / (COLUMNS * 0.5);
  const dy = (row - LINES.length / 2) / (LINES.length * 0.5);
  const distance = Math.min(1, Math.hypot(dx, dy));
  // 35° → magenta → 220°: the short way round, so the ramp never passes through green.
  const hue = (35 - 185 * distance ** 1.15 + 360) % 360;
  const saturation = 95 - 25 * distance;
  const lightness = Math.min(92, 20 + 55 * density ** 0.9);
  return `hsl(${hue.toFixed(0)} ${saturation.toFixed(0)}% ${lightness.toFixed(0)}%)`;
}

export function BrandArt() {
  return (
    <div className='brand-art'>
      <pre className='brand-art__pre' aria-hidden='true'>
        {LINES.map((line, row) => (
          <div key={row}>
            {[...line].map((char, column) => {
              const index = RAMP.indexOf(char);
              if (char === ' ' || index < 0) return <span key={column}>{char}</span>;
              return (
                <span key={column} style={{ color: tint(column, row, index / STOPS) }}>
                  {char}
                </span>
              );
            })}
          </div>
        ))}
      </pre>
      <p className='brand-art__credit'>
        REDRICK <span aria-hidden='true'>·</span> v{redrick.version} <span aria-hidden='true'>·</span>{' '}
        <a href='https://github.com/patricktabar/redrick'>github.com/patricktabar/redrick</a>
      </p>
    </div>
  );
}
