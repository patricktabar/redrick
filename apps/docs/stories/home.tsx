/**
 * The landing page blocks. MDX cannot lay out a hero, so the markup lives here and the page composes it —
 * same tokens, same fonts, no colours of its own.
 */
import type { ReactNode } from 'react';
import { ART } from '@patricktabar/redrick-react/devtools';
import { registry } from '@patricktabar/redrick-react/registry';
// The pattern is a family with its own stylesheet; `styles.css` is the barrel and does not include it.
import '@patricktabar/redrick-react/pattern/styles.css';

/*
 * The family count is read, not typed. It said 97 here — and 96 in the sentence below it, and 94 in the
 * README — while the registry in the published package holds 105.
 */
const FAMILIES = registry.length;

const INK = 'var(--rdk-color-fg-default)';
const MEASURE = {
  maxInlineSize: 1080,
  marginInline: 'auto',
  paddingInline: 'clamp(16px, 4vw, 48px)',
} as const;

const MUTED = 'var(--rdk-color-fg-muted)';
const ACCENT = 'var(--rdk-color-accent-9)';
const LINE = 'var(--rdk-color-border-subtle)';
const CARD = 'var(--rdk-color-bg-surface)';

export function Hero() {
  return (
    <section
      style={{
        display: 'grid',
        gap: 'var(--rdk-space-300)',
        padding: 'var(--rdk-space-600) 0 var(--rdk-space-500)',
        borderBlockEnd: `1px solid ${LINE}`,
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: 'var(--rdk-font-family-mono)',
          fontSize: 11,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: ACCENT,
        }}
      >
        {`Design system · React 19 · ${FAMILIES} families`}
      </p>
      <h1
        style={{
          margin: 0,
          fontFamily: 'var(--rdk-font-family-serif)',
          fontSize: 'clamp(40px, 6vw, 72px)',
          lineHeight: 1.02,
          letterSpacing: '-0.02em',
          color: INK,
          maxInlineSize: '18ch',
        }}
      >
        A design system that ships its decisions.
      </h1>
      <p style={{ margin: 0, maxInlineSize: '62ch', fontSize: 17, lineHeight: 1.55, color: MUTED }}>
        Tokens compiled once, twenty-six themes derived in OKLCH, and ninety-seven component families whose
        behaviour is React Aria&rsquo;s and whose surface is a stylesheet you can read. Nothing here needs a
        framework, a build plugin or a class name.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <a href={storyHref('/docs/guides-getting-started--docs')} target='_top' style={buttonStyle(true)}>
          Getting started
        </a>
        <a href={storyHref('/docs/foundations-color--docs')} target='_top' style={buttonStyle(false)}>
          See the foundations
        </a>
      </div>
    </section>
  );
}

/**
 * The manager page at `path`. The docs render inside the preview iframe, so a bare `?path=` would navigate
 * the iframe to the manager's URL: the top window is the manager, and its URL is this page with the query
 * replaced — same origin, same folder, so a static Storybook under a subpath keeps working.
 */
function storyHref(path: string): string {
  const fallback = `?path=${path}`;
  if (typeof window === 'undefined') return fallback;
  try {
    const url = new URL(window.top?.location.href ?? window.location.href);
    url.search = `?path=${path}`;
    return url.href;
  } catch {
    return fallback;
  }
}

function buttonStyle(primary: boolean) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    blockSize: 40,
    padding: '0 18px',
    borderRadius: 'var(--rdk-radius-md)',
    font: '600 14px/1 var(--rdk-font-family-sans)',
    textDecoration: 'none',
    color: primary ? 'var(--rdk-tone-accent-on-solid)' : INK,
    background: primary ? 'var(--rdk-tone-accent-solid)' : 'transparent',
    border: `1px solid ${primary ? 'transparent' : LINE}`,
  } as const;
}

function Card({ title, children, href }: { title: string; children: ReactNode; href: string }) {
  return (
    <a
      href={href}
      target='_top'
      style={{
        display: 'grid',
        gap: 6,
        padding: '18px 18px 20px',
        borderRadius: 'var(--rdk-radius-md)',
        border: `1px solid ${LINE}`,
        background: CARD,
        textDecoration: 'none',
        color: INK,
      }}
    >
      <strong style={{ font: '600 15px/1.3 var(--rdk-font-family-sans)' }}>{title}</strong>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: MUTED }}>{children}</span>
    </a>
  );
}

export function StartHere() {
  return (
    <section style={{ display: 'grid', gap: 14, padding: 'var(--rdk-space-500) 0' }}>
      <h2 style={sectionTitle}>Start here</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        <Card title='Integration' href={storyHref('/docs/guides-integration--docs')}>
          Six stylesheets in a fixed order, one attribute on <code>&lt;html&gt;</code>, and the boundary
          that trips people up.
        </Card>
        <Card title='Theming' href={storyHref('/docs/guides-theming--docs')}>
          How a theme is derived, what a preset changes, and how to build one from two brand colours.
        </Card>
        <Card title='Composition' href={storyHref('/docs/guides-composition--docs')}>
          What the parts of a family are, and the rules that keep a new one from being a second Button.
        </Card>
        <Card title='For agents' href={storyHref('/docs/guides-agent-integration-mcp--docs')}>
          The MCP server: fourteen tools over the registry, the tokens and the theme generator.
        </Card>
      </div>
    </section>
  );
}

export function Packages() {
  const rows = [
    ['redrick-tokens', 'DTCG JSON compiled by Style Dictionary into CSS, JS and a schema.'],
    ['redrick-themes', 'Twenty-six palettes built on 12-step OKLCH ramps.'],
    ['redrick-fonts', 'The serif/sans/mono trio, self-hosted as @font-face.'],
    ['redrick-formats', 'Intl wrapped once: numbers, currency, dates, bytes, durations.'],
    ['redrick-react', `${FAMILIES} families — React Aria behaviour, plain CSS surface.`],
    ['redrick-data-table', 'TanStack for the model, React Aria for the semantics.'],
    ['redrick-react-charts', 'Recharts wrappers coloured only through chart tokens.'],
    ['redrick-agents', 'AGENTS.md and DESIGN.md, for the tools that write code here.'],
    ['redrick-mcp', 'Model Context Protocol over stdio.'],
  ];
  return (
    <section
      style={{
        display: 'grid',
        gap: 14,
        paddingBlock: 'var(--rdk-space-800)',
        // The metric strip ends flush; this is the space that keeps the two blocks from reading as one.
        marginBlockStart: 'var(--rdk-space-800)',
        borderBlockStart: `1px solid ${LINE}`,
      }}
    >
      <h2 style={sectionTitle}>Nine packages, one version</h2>
      <div style={{ display: 'grid', gap: 1, background: LINE, borderRadius: 10, overflow: 'hidden' }}>
        {rows.map(([name, what]) => (
          <div
            key={name}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(180px, 260px) 1fr',
              gap: 16,
              alignItems: 'baseline',
              padding: '12px 16px',
              background: CARD,
            }}
          >
            <code style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 12.5, color: ACCENT }}>
              @patricktabar/{name}
            </code>
            <span style={{ fontSize: 13.5, color: MUTED }}>{what}</span>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, fontSize: 13, color: MUTED }}>
        Every package is released in lockstep: the version on this page is the version of all nine.
      </p>
    </section>
  );
}

const sectionTitle = {
  margin: 0,
  fontFamily: 'var(--rdk-font-family-serif)',
  fontSize: 26,
  letterSpacing: '-0.01em',
  color: INK,
} as const;

export function Page({ children }: { children: ReactNode }) {
  return (
    <div
      className='rdk-home'
      style={{ background: 'var(--rdk-color-bg-canvas)', minBlockSize: '100vh' }}
    >
      {children}
    </div>
  );
}
// ─── the hero with the mark ────────────────────────────────────────────────────────────────────────

const OCTOPUS = String.raw`                    .'[j{1{],         . [JCUt,    .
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
const ART_LINES = OCTOPUS.split('\n');
const ART_COLUMNS = Math.max(...ART_LINES.map((line) => line.length));

function tint(column: number, row: number, density: number): string {
  const dx = (column - ART_COLUMNS / 2) / (ART_COLUMNS * 0.5);
  const dy = (row - ART_LINES.length / 2) / (ART_LINES.length * 0.5);
  const distance = Math.min(1, Math.hypot(dx, dy));
  const hue = (35 - 185 * distance ** 1.15 + 360) % 360;
  const saturation = 95 - 25 * distance;
  const lightness = Math.min(92, 20 + 55 * density ** 0.9);
  return `hsl(${hue.toFixed(0)} ${saturation.toFixed(0)}% ${lightness.toFixed(0)}%)`;
}

function Plate({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        padding: 22,
        borderRadius: 'var(--rdk-radius-md)',
        background: '#14100e',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
}

export function OctopusArt() {
  return (
    <pre
      aria-hidden='true'
      style={{
        margin: 0,
        fontFamily: 'var(--rdk-font-family-mono)',
        fontSize: 9,
        lineHeight: '8px',
        whiteSpace: 'pre',
      }}
    >
      {ART_LINES.map((line, row) => (
        <div key={row}>
          {[...line].map((char, column) => {
            const index = RAMP.indexOf(char);
            if (char === ' ' || index < 0) return <span key={column}>{char}</span>;
            return (
              <span key={column} style={{ color: tint(column, row, index / (RAMP.length - 1)) }}>
                {char}
              </span>
            );
          })}
        </div>
      ))}
    </pre>
  );
}

export function OctopusImage({ invert = false }: { invert?: boolean }) {
  return (
    <img
      src='./img/octopus.png'
      alt=''
      style={{
        display: 'block',
        inlineSize: '100%',
        maxInlineSize: 420,
        blockSize: 'auto',
        // The engraving is dark ink on paper; on a dark plate it needs to be the light.
        filter: invert ? 'invert(1) brightness(1.35) contrast(1.05)' : undefined,
      }}
    />
  );
}

/** The numbers a stranger wants before reading anything. */
export function Facts() {
  const facts = [
    [String(FAMILIES), 'component families'],
    ['26', 'themes in OKLCH'],
    ['9', 'packages, one version'],
    ['0', 'className required'],
  ];
  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 1,
        background: LINE,
        borderRadius: 10,
        overflow: 'hidden',
        marginBlockStart: 'var(--rdk-space-500)',
      }}
    >
      {facts.map(([value, label]) => (
        <div key={label} style={{ display: 'grid', gap: 4, padding: '18px 16px', background: CARD }}>
          <span
            style={{
              fontFamily: 'var(--rdk-font-family-serif)',
              fontSize: 34,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              color: INK,
            }}
          >
            {value}
          </span>
          <span style={{ fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: MUTED }}>
            {label}
          </span>
        </div>
      ))}
    </section>
  );
}

export function HeroGraphic({ kind }: { kind: 'ascii' | 'image' }) {
  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
        gap: 'var(--rdk-space-500)',
        alignItems: 'center',
        padding: 'var(--rdk-space-500) 0',
        borderBlockEnd: `1px solid ${LINE}`,
      }}
    >
      <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-mono)',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: ACCENT,
          }}
        >
          Design system · React 19
        </p>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-serif)',
            fontSize: 'clamp(34px, 4.4vw, 56px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            color: INK,
          }}
        >
          A design system that ships its decisions.
        </h1>
        <p style={{ margin: 0, maxInlineSize: '52ch', fontSize: 16, lineHeight: 1.55, color: MUTED }}>
          Tokens compiled once, twenty-six themes derived in OKLCH, and ninety-seven component families whose
          behaviour is React Aria&rsquo;s and whose surface is a stylesheet you can read.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a href={storyHref('/docs/guides-getting-started--docs')} target='_top' style={buttonStyle(true)}>
            Getting started
          </a>
          <a href={storyHref('/docs/guides-packages-and-the-repository--docs')} target='_top' style={buttonStyle(false)}>
            Find out more
          </a>
        </div>
      </div>
      <Plate>{kind === 'ascii' ? <OctopusArt /> : <OctopusImage invert />}</Plate>
    </section>
  );
}


// ─── the quiet hero: the mark as a field, the title slim, a gradient on the promise ────────────────

/*
 * The gradient the Pages hero paints on `read`, verbatim: 84deg from the brand red through two warmer
 * steps to the amber. It used to be this file's own (96deg, accent → #c2410c → #7c2d12), which read as
 * rust; the claim and its emphasis are one sentence, so they are one gradient.
 */
const GRADIENT = `linear-gradient(84deg, #b3232d 0%, #cf3f39 38%, #e0533f 66%, #d8a05a 96%)`;

function GradientWord({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        // Storybook's docs CSS sets a font-size on spans inside content; without this the highlighted
        // phrase prints at body size in the middle of a 62px headline.
        fontSize: 'inherit',
        fontWeight: 'inherit',
        lineHeight: 'inherit',
        letterSpacing: 'inherit',
        // The highlighted phrase is one idea; it must not break across two lines and split the gradient.
        whiteSpace: 'nowrap',
        backgroundImage: GRADIENT,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {children}
    </span>
  );
}

export function HeroField({ kind, opacity }: { kind: 'ascii' | 'image'; opacity: number }) {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: 'var(--rdk-space-700) 0 var(--rdk-space-600)',
        borderBlockEnd: `1px solid ${LINE}`,
      }}
    >
      <div
        aria-hidden='true'
        style={{
          position: 'absolute',
          insetBlockStart: '50%',
          insetInlineEnd: '-4%',
          transform: 'translateY(-50%)',
          inlineSize: kind === 'image' ? '58%' : '52%',
          opacity,
          pointerEvents: 'none',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {kind === 'image' ? (
          <img src='./img/octopus.png' alt='' style={{ inlineSize: '100%', blockSize: 'auto' }} />
        ) : (
          <OctopusArt />
        )}
      </div>

      <div style={{ position: 'relative', display: 'grid', gap: 'var(--rdk-space-300)', maxInlineSize: '46ch' }}>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-mono)',
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: ACCENT,
          }}
        >
          {`Design system · React 19 · ${FAMILIES} families`}
        </p>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-serif)',
            fontWeight: 400,
            fontSize: 'clamp(32px, 3.9vw, 48px)',
            lineHeight: 1.06,
            letterSpacing: '-0.015em',
            color: INK,
          }}
        >
          A design system that <GradientWord>ships its decisions</GradientWord>.
        </h1>
        <p style={{ margin: 0, maxInlineSize: '52ch', fontSize: 16.5, lineHeight: 1.6, color: MUTED }}>
          Tokens compiled once, twenty-six themes derived in OKLCH, and {FAMILIES} families whose behaviour
          is React Aria&rsquo;s and whose surface is a stylesheet you can read.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a href={storyHref('/docs/guides-getting-started--docs')} target='_top' style={buttonStyle(true)}>
            Getting started
          </a>
          <a href={storyHref('/docs/guides-packages-and-the-repository--docs')} target='_top' style={buttonStyle(false)}>
            Find out more
          </a>
        </div>
      </div>
    </section>
  );
}


// ─── final direction: the title in serif, "Design System" in gradient, the mark drawn in a tone ──────


/** The art as a field: one tone, barely darker than the paper, so it reads as a watermark with form. */
export function ArtField({ tone = '#e7ddd6', size = 5.5 }: { tone?: string; size?: number }) {
  return (
    <pre
      aria-hidden='true'
      style={{
        margin: 0,
        fontFamily: 'var(--rdk-font-family-mono)',
        fontSize: size,
        lineHeight: `${Math.round(size * 0.92)}px`,
        whiteSpace: 'pre',
        color: tone,
      }}
    >
      {ART}
    </pre>
  );
}

export function HeroFinal({ artTone = '#d9ccc3', artSize = 9 }: { artTone?: string; artSize?: number }) {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        // Two washes, both circular and both faint: one accent light from the top right, one warm from the
        // bottom left. They carry the emphasis the title would otherwise have to shout.
        background: [
          'radial-gradient(120% 90% at 92% -10%, color-mix(in oklch, var(--rdk-color-accent-9) 7%, transparent), transparent 65%)',
          'radial-gradient(90% 80% at -10% 110%, color-mix(in oklch, #c2410c 5%, transparent), transparent 62%)',
          'var(--rdk-color-bg-canvas)',
        ].join(', '),
        // One rhythm for the whole hero: 48 above, 32 below; the blocks inside use 12 / 16 / 24.
        paddingBlock: 'var(--rdk-space-800) var(--rdk-space-600)',
        borderBlockEnd: `1px solid ${LINE}`,
      }}
    >
      {/* The library's own texture: a dot field, in the accent, faint enough to stay a ground. */}
      <div
        aria-hidden='true'
        className='rdk-pattern rdk-pattern--dots'
        style={
          {
            '--rdk-pattern-ink': 'color-mix(in oklch, var(--rdk-color-accent-9) 100%, transparent)',
            '--rdk-pattern-size': '12px',
            // The field itself is a gradient of transparency: 5% on the side the sentence starts, 25% on
            // the side it ends, so the texture grows where there is room for it.
            maskImage:
              'linear-gradient(105deg, rgb(0 0 0 / 0.05) 0%, rgb(0 0 0 / 0.25) 100%)',
            opacity: 1,
          } as React.CSSProperties
        }
      />

      <div
        aria-hidden='true'
        style={{
          position: 'absolute',
          insetBlockStart: 0,
          insetInlineEnd: 0,
          inlineSize: '46%',
          pointerEvents: 'none',
          // Fade the field into the paper on both axes, so it never sits under the sentence.
          maskImage:
            'linear-gradient(to left, #000 30%, transparent 85%), linear-gradient(to bottom, #000 55%, transparent 95%)',
          maskComposite: 'intersect',
        }}
      >
        <ArtField tone={artTone} size={artSize} />
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'grid',
          // The rhythm: eyebrow → title → body → actions, each on the spacing scale.
          gap: 'var(--rdk-space-400)',
          maxInlineSize: '34rem',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-mono)',
            fontSize: 11,
            lineHeight: 1,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: ACCENT,
          }}
        >
          {`React 19 · ${FAMILIES} families · 26 themes`}
        </p>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--rdk-font-family-serif)',
            fontWeight: 400,
            fontSize: 'clamp(30px, 3.6vw, 46px)',
            lineHeight: 1.05,
            letterSpacing: '-0.015em',
            color: INK,
          }}
        >
          A <GradientWord>design system</GradientWord> that ships its decisions.
        </h1>
        <p
          style={{
            margin: 0,
            maxInlineSize: '52ch',
            fontSize: 16.5,
            lineHeight: 1.6,
            color: MUTED,
          }}
        >
          Tokens compiled once, twenty-six themes derived in OKLCH, and {FAMILIES} families whose behaviour
          is React Aria&rsquo;s and whose surface is a stylesheet you can read.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBlockStart: 'var(--rdk-space-200)' }}>
          <a href={storyHref('/docs/guides-getting-started--docs')} target='_top' style={buttonStyle(true)}>
            Getting started
          </a>
          <a href={storyHref('/docs/guides-packages-and-the-repository--docs')} target='_top' style={buttonStyle(false)}>
            Find out more
          </a>
        </div>
      </div>
    </section>
  );
}

/** A tag inside a card: the small coloured facts that make a card read as a meter. */
export function Tag({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '2px 7px',
        borderRadius: 999,
        fontSize: 9.5,
        lineHeight: 1.35,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        fontFamily: 'var(--rdk-font-family-mono)',
        color: tone,
        background: `color-mix(in oklch, ${tone} 12%, transparent)`,
        border: `1px solid color-mix(in oklch, ${tone} 26%, transparent)`,
      }}
    >
      <span style={{ inlineSize: 4, blockSize: 4, borderRadius: 999, background: tone }} />
      {children}
    </span>
  );
}


export function MetricsTagged() {
  const facts = [
    { value: String(FAMILIES), label: 'component families', tag: 'React Aria', tone: '#b3232d' },
    { value: '26', label: 'themes in OKLCH', tag: '12-step ramps', tone: '#a16207' },
    { value: '9', label: 'packages, one version', tag: 'lockstep', tone: '#0f766e' },
    { value: '0', label: 'className required', tag: 'tokens only', tone: '#6d28d9' },
  ];
  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
        gap: 1,
        background: LINE,
        borderRadius: 10,
        overflow: 'hidden',
        marginBlockStart: 'var(--rdk-space-800)',
      }}
    >
      {facts.map(({ value, label, tag, tone }) => (
        <div
          key={label}
          style={{ display: 'grid', gap: 6, alignContent: 'start', padding: '18px 16px 20px', background: CARD }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
            <span
              style={{
                fontFamily: 'var(--rdk-font-family-serif)',
                fontSize: 36,
                lineHeight: 1,
                letterSpacing: '-0.02em',
                color: INK,
              }}
            >
              {value}
            </span>
            <Tag tone={tone}>{tag}</Tag>
          </div>
          <span style={{ fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: MUTED }}>
            {label}
          </span>
        </div>
      ))}
    </section>
  );
}


// ─── bands: full-bleed grounds, measured content ─────────────────────────────────────────────────────

const WASHES = [
  // Two warm lights carry the hero: a red at the top right and an orange low on the left. A single cool
  // violet at the bottom right keeps the warm pair from turning the paper muddy.
  'radial-gradient(120% 95% at 94% -12%, color-mix(in oklch, #e11d48 15%, transparent), transparent 60%)',
  'radial-gradient(105% 90% at -12% 108%, color-mix(in oklch, #f97316 14%, transparent), transparent 58%)',
  'radial-gradient(65% 55% at 62% 118%, color-mix(in oklch, #6366f1 8%, transparent), transparent 62%)',
  'var(--rdk-color-bg-canvas)',
].join(', ');

export function HeroBand() {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: WASHES,
        paddingBlock: 'var(--rdk-space-800) var(--rdk-space-600)',
        borderBlockEnd: `1px solid ${LINE}`,
      }}
    >
      <div
        aria-hidden='true'
        className='rdk-pattern rdk-pattern--dots'
        style={
          {
            '--rdk-pattern-ink': 'color-mix(in oklch, var(--rdk-color-accent-9) 100%, transparent)',
            '--rdk-pattern-size': '12px',
            // The field itself is a gradient of transparency: 5% on the side the sentence starts, 25% on
            // the side it ends, so the texture grows where there is room for it.
            maskImage:
              'linear-gradient(105deg, rgb(0 0 0 / 0.05) 0%, rgb(0 0 0 / 0.25) 100%)',
            opacity: 1,
          } as React.CSSProperties
        }
      />

      <div style={{ ...MEASURE, position: 'relative', display: 'grid' }}>
        <div
          style={{
            display: 'grid',
            gap: 'var(--rdk-space-300)',
            maxInlineSize: '34rem',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--rdk-font-family-mono)',
              fontSize: 11,
              lineHeight: 1,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: ACCENT,
            }}
          >
            {`React 19 · ${FAMILIES} families · 26 themes`}
          </p>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--rdk-font-family-serif)',
              fontWeight: 400,
              fontSize: 'clamp(30px, 3.6vw, 46px)',
              lineHeight: 1.05,
              letterSpacing: '-0.015em',
              color: INK,
            }}
          >
            <span
              style={{
                // The wordmark keeps its own voice: sans, 600, two reds — the same lockup the docs chrome
                // wears, so the page opens with the name rather than a slogan.
                fontFamily: 'var(--rdk-font-family-sans)',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                // Storybook's docs CSS sets a font-size on spans in content; the wordmark must ride the
                // headline's size, not the body's.
                fontSize: 'inherit',
                lineHeight: 'inherit',
              }}
            >
              {/* The manager's own pair, not the accent token: the lockup is two fixed reds, and the home
                  page was the one place painting a third (#c33a3f) for the same four letters. */}
              <span style={{ color: '#b3232d', fontSize: 'inherit' }}>Red</span>
              <span style={{ color: '#7f1620', fontSize: 'inherit' }}>rick</span>
            </span>
            . A design system your agent can <GradientWord>read</GradientWord>.
          </h1>
          <p style={{ margin: 0, maxInlineSize: '52ch', fontSize: 16.5, lineHeight: 1.6, color: MUTED }}>
            Tokens compiled once, twenty-six themes derived in OKLCH, and {FAMILIES} families whose
            behaviour is React Aria&rsquo;s and whose surface is a stylesheet you can read.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBlockStart: 'var(--rdk-space-200)' }}>
            <a href={storyHref('/docs/guides-getting-started--docs')} target='_top' style={buttonStyle(true)}>
              Getting started
            </a>
            <a href={storyHref('/docs/guides-packages-and-the-repository--docs')} target='_top' style={buttonStyle(false)}>
              Find out more
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MetricsBand() {
  const facts = [
    { value: String(FAMILIES), label: 'component families', tag: 'React Aria', tone: '#b3232d' },
    { value: '26', label: 'themes in OKLCH', tag: '12-step ramps', tone: '#a16207' },
    { value: '9', label: 'packages, one version', tag: 'lockstep', tone: '#0f766e' },
    { value: '0', label: 'className required', tag: 'tokens only', tone: '#6d28d9' },
  ];
  return (
    <section style={{ paddingBlock: 'var(--rdk-space-600)' }}>
      <div style={MEASURE}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 0,
            borderRadius: 12,
            overflow: 'hidden',
            // The same glass as the package list: one material, two surfaces.
            background: 'color-mix(in oklch, var(--rdk-color-bg-surface) 58%, transparent)',
            backdropFilter: 'blur(18px) saturate(115%)',
            WebkitBackdropFilter: 'blur(18px) saturate(115%)',
            border: '1px solid color-mix(in oklch, var(--rdk-color-border-subtle) 75%, transparent)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.55)',
          }}
        >
          {facts.map(({ value, label, tag, tone }) => (
            <div
              key={label}
              style={{
                display: 'grid',
                gap: 'var(--rdk-space-200)',
                alignContent: 'start',
                padding: '14px 16px 15px',
                background: 'transparent',
                borderInlineStart: `1px solid color-mix(in oklch, ${LINE} 70%, transparent)`,
              }}
            >
              <span style={{ justifySelf: 'start' }}>
                <Tag tone={tone}>{tag}</Tag>
              </span>
              <span
                style={{
                  fontFamily: 'var(--rdk-font-family-serif)',
                  fontSize: 34,
                  lineHeight: 0.95,
                  letterSpacing: '-0.02em',
                  color: INK,
                }}
              >
                {value}
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  lineHeight: 1.3,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: MUTED,
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PackagesBand() {
  const rows: [string, string, string][] = [
    ['tokens', 'redrick-tokens', 'DTCG JSON compiled by Style Dictionary into CSS, JS and a schema.'],
    ['themes', 'redrick-themes', 'Twenty-six palettes built on 12-step OKLCH ramps.'],
    ['fonts', 'redrick-fonts', 'The serif/sans/mono trio, self-hosted as @font-face.'],
    ['formats', 'redrick-formats', 'Intl wrapped once: numbers, currency, dates, bytes, durations.'],
    ['react', 'redrick-react', `${FAMILIES} families — React Aria behaviour, plain CSS surface.`],
    ['data-table', 'redrick-data-table', 'TanStack for the model, React Aria for the semantics.'],
    ['charts', 'redrick-react-charts', 'Recharts wrappers coloured only through chart tokens.'],
    ['agents', 'redrick-agents', 'AGENTS.md and DESIGN.md, for the tools that write code here.'],
    ['mcp', 'redrick-mcp', 'Model Context Protocol over stdio.'],
  ];
  return (
    <section style={{ paddingBlockEnd: 'var(--rdk-space-600)' }}>
      <div style={MEASURE}>
        <h2
          style={{
            margin: '0 0 var(--rdk-space-300)',
            fontFamily: 'var(--rdk-font-family-serif)',
            // Slim, not bold: the heading introduces a list, it should not shout over it.
            fontWeight: 400,
            fontSize: 20,
            letterSpacing: '-0.01em',
            color: INK,
          }}
        >
          Nine packages, one version
        </h2>
        <div
          style={{
            display: 'grid',
            gap: 0,
            borderRadius: 12,
            overflow: 'hidden',
            // Glass: the panel keeps its own tint, but what is behind it — the engraving — reaches the
            // eye as light, not as detail.
            background: 'color-mix(in oklch, var(--rdk-color-bg-surface) 58%, transparent)',
            backdropFilter: 'blur(18px) saturate(115%)',
            WebkitBackdropFilter: 'blur(18px) saturate(115%)',
            border: '1px solid color-mix(in oklch, var(--rdk-color-border-subtle) 75%, transparent)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.55)',
          }}
        >
          {rows.map(([icon, name, what]) => (
            <div
              key={name}
              style={{
                display: 'grid',
                gridTemplateColumns: '16px minmax(160px, 240px) 1fr',
                gap: 'var(--rdk-space-300)',
                alignItems: 'center',
                padding: '7px 16px',
                background: 'transparent',
                borderBlockStart: `1px solid color-mix(in oklch, ${LINE} 70%, transparent)`,
              }}
            >
              <span style={{ color: ACCENT, display: 'inline-flex' }}>
                <PackageIcon name={icon} />
              </span>
              <code style={{ fontFamily: 'var(--rdk-font-family-mono)', fontSize: 11.5, color: ACCENT }}>
                {name}
              </code>
              <span style={{ fontSize: 11.5, lineHeight: 1.4, color: MUTED }}>{what}</span>
            </div>
          ))}
        </div>
        <p style={{ margin: 'var(--rdk-space-300) 0 0', fontSize: 11.5, color: MUTED }}>
          Every package is released in lockstep: the version on this page is the version of all nine.
        </p>
      </div>
    </section>
  );
}

// ─── icons: nine marks, drawn where they are used, so the page needs no icon dependency ─────────────

const ICON_PATHS: Record<string, string> = {
  tokens: 'M12 3v6a3 3 0 0 0 3 3h3M5 21l7-7M3 12a9 9 0 1 0 9-9',
  themes: 'M12 3a9 9 0 1 0 0 18 3 3 0 0 0 0-6 3 3 0 0 1 0-6 3 3 0 0 0 0-6',
  fonts: 'M4 6V4h16v2M12 4v16M9 20h6',
  formats: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
  react: 'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M20 12c0 2-3.6 4-8 4S4 14 4 12s3.6-4 8-4 8 2 8 4M12 4c2 0 4 3.6 4 8s-2 8-4 8-4-3.6-4-8 2-8 4-8',
  'data-table': 'M3 5h18v14H3zM3 10h18M9 10v9M15 10v9',
  charts: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  agents: 'M8 8h8v8H8zM12 3v5M12 16v5M3 12h5M16 12h5M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2',
  mcp: 'M9 3v6a3 3 0 0 0 6 0V3M12 12v9M8 21h8',
};

export function PackageIcon({ name }: { name: string }) {
  const path = ICON_PATHS[name] ?? ICON_PATHS.tokens;
  return (
    <svg
      width='16'
      height='16'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      style={{ flex: 'none' }}
    >
      <path d={path ?? ''} />
    </svg>
  );
}


/**
 * The body of the page, with the mark behind it: black and white, twenty percent, large enough to read
 * as a field rather than a logo. The content sits above it.
 */
export function ContentField({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <img
        src='./img/octopus.png'
        alt=''
        aria-hidden='true'
        style={{
          position: 'absolute',
          insetBlock: 0,
          insetInlineEnd: 0,
          // Fitted by height, not width: the field is short and wide, and sizing by width cut the
          // tentacles at the bottom edge.
          blockSize: '100%',
          inlineSize: 'auto',
          maxInlineSize: '96%',
          objectFit: 'contain',
          objectPosition: 'right center',
          opacity: 0.2,
          filter: 'grayscale(1) contrast(1.05)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}
