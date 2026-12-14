/**
 * The landing page blocks. MDX cannot lay out a hero, so the markup lives here and the page composes it —
 * same tokens, same fonts, no colours of its own.
 */
import type { ReactNode } from 'react';

const INK = 'var(--rdk-color-fg-default)';
const MUTED = 'var(--rdk-color-fg-muted)';
const ACCENT = 'var(--rdk-color-accent-9)';
const LINE = 'var(--rdk-color-border-subtle)';
const CANVAS = 'var(--rdk-color-bg-canvas)';
const CARD = 'var(--rdk-color-bg-surface)';

export function Hero() {
  return (
    <section
      style={{
        display: 'grid',
        gap: 'calc(var(--rdk-space-300) * 1px)',
        padding: 'calc(var(--rdk-space-600) * 1px) 0 calc(var(--rdk-space-500) * 1px)',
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
        Design system · React 19 · 96 families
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
        Tokens compiled once, twenty-six themes derived in OKLCH, and ninety-six component families whose
        behaviour is React Aria&rsquo;s and whose surface is a stylesheet you can read. Nothing here needs a
        framework, a build plugin or a class name.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <a href='?path=/docs/guides-integration--docs' style={buttonStyle(true)}>
          Install it
        </a>
        <a href='?path=/docs/foundations-color--docs' style={buttonStyle(false)}>
          See the foundations
        </a>
      </div>
    </section>
  );
}

function buttonStyle(primary: boolean) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '10px 16px',
    borderRadius: 'calc(var(--rdk-radius-md) * 1px)',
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
      style={{
        display: 'grid',
        gap: 6,
        padding: '18px 18px 20px',
        borderRadius: 'calc(var(--rdk-radius-md) * 1px)',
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
    <section style={{ display: 'grid', gap: 14, padding: 'calc(var(--rdk-space-500) * 1px) 0' }}>
      <h2 style={sectionTitle}>Start here</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        <Card title='Integration' href='?path=/docs/guides-integration--docs'>
          Six stylesheets in a fixed order, one attribute on <code>&lt;html&gt;</code>, and the boundary
          that trips people up.
        </Card>
        <Card title='Theming' href='?path=/docs/guides-theming--docs'>
          How a theme is derived, what a preset changes, and how to build one from two brand colours.
        </Card>
        <Card title='Composition' href='?path=/docs/guides-composition--docs'>
          What the parts of a family are, and the rules that keep a new one from being a second Button.
        </Card>
        <Card title='For agents' href='?path=/docs/guides-agent-integration-mcp--docs'>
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
    ['redrick-react', 'Ninety-six families — React Aria behaviour, plain CSS surface.'],
    ['redrick-data-table', 'TanStack for the model, React Aria for the semantics.'],
    ['redrick-react-charts', 'Recharts wrappers coloured only through chart tokens.'],
    ['redrick-agents', 'AGENTS.md and DESIGN.md, for the tools that write code here.'],
    ['redrick-mcp', 'Model Context Protocol over stdio.'],
  ];
  return (
    <section style={{ display: 'grid', gap: 14, padding: 'calc(var(--rdk-space-400) * 1px) 0' }}>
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
    <div style={{ background: CANVAS, padding: '0 clamp(16px, 4vw, 48px)', maxInlineSize: 1080 }}>
      {children}
    </div>
  );
}
