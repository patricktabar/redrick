import { Suspense, createElement, lazy, useMemo, useState, type ComponentType, type SVGProps } from 'react';
import dynamicIconImports from 'lucide-react/dynamicIconImports';
import { Button } from '@patricktabar/redrick-react/button';
import { SegmentedControl } from '@patricktabar/redrick-react/segmented-control';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Text } from '@patricktabar/redrick-react/typography';
import { studioToasts } from './toasts.ts';

/**
 * The whole lucide set, without the whole lucide set in the bundle: the names come from
 * `dynamicIconImports` and each glyph is a chunk of its own, fetched when it is rendered. A studio that
 * shipped 2,400 icons as one file would take seconds to open and megabytes to serve, for a tab a person
 * visits once.
 */
type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

const NAMES = Object.keys(dynamicIconImports as Record<string, unknown>).sort();
const LIMIT = 240;

const loaders = dynamicIconImports as unknown as Record<string, () => Promise<{ default: IconComponent }>>;

/**
 * Built once, at module scope: a `lazy()` created during render is a new component type on every pass, which
 * remounts the subtree and is exactly what the compiler rules refuse. 2,465 thin wrappers cost nothing until
 * one of them renders.
 */
const LAZY = new Map<string, IconComponent>(
  NAMES.map((name) => [name, lazy(loaders[name] ?? (() => Promise.reject(new Error(`no icon ${name}`))))]),
);

/**
 * Renders one lazily-loaded glyph. `createElement` on a module-scope component, so the compiler does not read
 * this as a component defined during render.
 */
function LazyIcon({ name, size, ...props }: { name: string; size?: number | string } & Omit<SVGProps<SVGSVGElement>, 'size'>) {
  const Icon = LAZY.get(name);
  if (!Icon) return null;
  return createElement(Icon, { 'aria-hidden': true, size, ...props });
}

const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
type IconSize = (typeof SIZES)[number];

/** The icons the three demo pages and the studio chrome actually use, with where they appear. */
const IN_THE_WILD: { name: string; where: string }[] = [
  { name: 'chevron-right', where: 'breadcrumb' },
  { name: 'sun', where: 'scheme · light' },
  { name: 'moon', where: 'scheme · dark' },
  { name: 'copy', where: 'copy link' },
  { name: 'download', where: 'download css' },
  { name: 'external-link', where: 'open demo' },
  { name: 'undo-2', where: 'undo' },
  { name: 'redo-2', where: 'redo' },
];

function IconTile({ name, size }: { name: string; size: IconSize }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
      studioToasts.add({ title: `Copiato: ${name}`, tone: 'success' }, { timeout: 2500 });
    } catch {
      studioToasts.add({ title: 'Il browser non ha permesso la copia', tone: 'warning' }, { timeout: 3000 });
    }
  };

  return (
    <button
      type='button'
      className='icons__tile'
      data-copied={copied || undefined}
      onClick={() => void copy()}
      title={`Copia «${name}»`}
    >
      <span
        className='icons__glyph'
        style={{ inlineSize: `var(--rdk-icon-size-${size})`, blockSize: `var(--rdk-icon-size-${size})` }}
      >
        <Suspense fallback={<span className='icons__placeholder' />}>
          <LazyIcon
            name={name}
            style={{ inlineSize: '100%', blockSize: '100%' }}
          />
        </Suspense>
      </span>
      <span className='icons__name'>{name}</span>
    </button>
  );
}

/**
 * The icon explorer: search by name, see the glyph at the four sizes the system ships, and copy the name
 * the consumer pastes into an import. Nothing here is a screenshot — every tile is the real component.
 */
export function IconsTab() {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState<IconSize>('md');

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return NAMES;
    return NAMES.filter((name) => name.includes(needle));
  }, [query]);

  const shown = matches.slice(0, LIMIT);

  return (
    <div className='icons'>
      <header className='icons__bar'>
        <SearchField
          aria-label='Cerca un’icona'
          placeholder='Cerca un’icona: arrow, check, user…'
          value={query}
          onChange={setQuery}
          size='sm'
        />
        <SegmentedControl.Root
          aria-label='Dimensione icona'
          selectionMode='single'
          disallowEmptySelection
          selectedKeys={[size]}
          onSelectionChange={(keys) => {
            const [next] = [...keys];
            if (next) setSize(next as IconSize);
          }}
        >
          {SIZES.map((entry) => (
            <SegmentedControl.Item
              key={entry}
              id={entry}
            >
              {entry}
            </SegmentedControl.Item>
          ))}
        </SegmentedControl.Root>
        <Text
          size='body-sm'
          tone='muted'
        >
          {matches.length} di {NAMES.length}
        </Text>
      </header>

      <section className='icons__wild'>
        <Text
          size='title-sm'
          as='strong'
        >
          In the wild
        </Text>
        <div className='icons__wild-row'>
          {IN_THE_WILD.map((entry) => {
            return (
              <span
                key={entry.name}
                className='icons__wild-item'
              >
                <Suspense fallback={null}>
                  <LazyIcon
                    name={entry.name}
                    size={16}
                  />
                </Suspense>
                <span className='icons__name'>{entry.name}</span>
                <span className='icons__where'>{entry.where}</span>
              </span>
            );
          })}
        </div>
      </section>

      {shown.length === 0 ? (
        <div className='icons__empty'>
          <Text as='p'>Nessuna icona si chiama «{query}».</Text>
          <Button
            emphasis='outline'
            size='sm'
            onPress={() => setQuery('')}
          >
            Azzera la ricerca
          </Button>
        </div>
      ) : (
        <div className='icons__grid'>
          {shown.map((name) => (
            <IconTile
              key={name}
              name={name}
              size={size}
            />
          ))}
        </div>
      )}

      {matches.length > LIMIT ? (
        <Text
          size='body-sm'
          tone='muted'
        >
          Mostrate {LIMIT} di {matches.length}: restringi la ricerca per vederle tutte.
        </Text>
      ) : null}
    </div>
  );
}
