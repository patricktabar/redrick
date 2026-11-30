#!/usr/bin/env node
/**
 * Packs the six published packages and installs them into a throwaway project, then compiles a sample
 * against them. This is the only check that sees what a consumer sees: the export map, the emitted
 * types, the stylesheet subpaths and the rewritten `workspace:` ranges.
 *
 *   node tools/consumer-check.mjs            # keep the temp dir on failure for inspection
 *   KEEP=0 node tools/consumer-check.mjs     # always clean up
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLISHED = [
  'redrick-tokens',
  'redrick-themes',
  'redrick-fonts',
  'redrick-react',
  'redrick-react-charts',
  'redrick-data-table',
  'redrick-mcp',
];

const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: 'pipe', encoding: 'utf8', env: { ...process.env, CI: '1' } });

const tarballs = (dir) => readdirSync(dir).filter((file) => file.endsWith('.tgz'));

const work = mkdtempSync(join(tmpdir(), 'rdk-consumer-'));
const packs = join(work, 'packs');
const app = join(work, 'app');
console.log(`consumer check in ${work}`);

let failed = false;
try {
  // 1. pack every published package as it would ship
  execFileSync('mkdir', ['-p', packs, app]);
  for (const name of PUBLISHED) {
    run('pnpm', ['pack', '--pack-destination', packs], join(root, 'packages', name));
  }
  const files = tarballs(packs);
  if (files.length !== PUBLISHED.length) throw new Error(`packed ${files.length} of ${PUBLISHED.length} packages`);

  // 2. a consumer with no workspace in sight. The tarballs still name their siblings by version
  // (pnpm rewrites `workspace:^` to `^0.1.0` at pack time), so the rehearsal points those at the
  // local files too; after a real publish they resolve from the registry instead.
  const local = Object.fromEntries(
    PUBLISHED.map((name) => {
      const file = files.find((candidate) => candidate.startsWith(`patricktabar-redrick-${name.replace('redrick-', '')}-`));
      if (!file) throw new Error(`no tarball for ${name}`);
      return [`@patricktabar/${name}`, `file:../packs/${file}`];
    }),
  );
  writeFileSync(
    join(app, 'package.json'),
    JSON.stringify(
      {
        name: 'rdk-consumer',
        private: true,
        type: 'module',
        dependencies: local,
        devDependencies: {
          '@types/react': '19.3.2',
          '@types/react-dom': '19.2.2',
          react: '19.3.1',
          'react-dom': '19.3.1',
          typescript: '6.0.3',
        },
      },
      null,
      2,
    ),
  );
  // pnpm 12 reads overrides from pnpm-workspace.yaml, not from `pnpm.overrides`.
  writeFileSync(
    join(app, 'pnpm-workspace.yaml'),
    ['packages:', "  - '.'", 'overrides:', ...Object.entries(local).map(([name, spec]) => `  '${name}': '${spec}'`), ''].join('\n'),
  );
  run('pnpm', ['install', '--prefer-offline'], app);

  // 3. compile a sample that touches the surfaces a consumer touches
  writeFileSync(
    join(app, 'css.d.ts'),
    "declare module '*.css';\ndeclare module '*.woff2';\n",
  );
  writeFileSync(
    join(app, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM'],
          module: 'ESNext',
          moduleResolution: 'Bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ['consumer.tsx', 'css.d.ts'],
      },
      null,
      2,
    ),
  );
  writeFileSync(
    join(app, 'consumer.tsx'),
    `import '@patricktabar/redrick-tokens/tokens.css';
import '@patricktabar/redrick-tokens/density.css';
import '@patricktabar/redrick-tokens/themes/redrick-dark.css';
import '@patricktabar/redrick-fonts/inter.css';
import '@patricktabar/redrick-react/styles.css';
import '@patricktabar/redrick-react/button/styles.css';
import { Button } from '@patricktabar/redrick-react/button';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { Table } from '@patricktabar/redrick-react/table';
import { LineChart } from '@patricktabar/redrick-react-charts';
import { generateTheme } from '@patricktabar/redrick-themes';
import presets from '@patricktabar/redrick-tokens/presets.json';

const theme = generateTheme({ id: 'acme', name: 'Acme', scheme: 'light', palette: { neutral: '#71717a', accent: '#4f46e5' } });

export function Screen() {
  return (
    <>
      <TextField.Root size='sm'>
        <TextField.Label>Name</TextField.Label>
        <TextField.Control />
      </TextField.Root>
      <Button emphasis='outline'>Save</Button>
      <Table.Root aria-label='Rows'>
        <Table.Header>
          <Table.Column>Name</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row id='1'>
            <Table.Cell>One</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
      <LineChart
        title='Revenue'
        data={[{ month: 'Jan', revenue: 1 }]}
        series={[{ key: 'revenue', label: 'Revenue' }]}
        xKey='month'
        xLabel='Month'
      />
      <span>{theme.audit.ok ? 'ok' : 'fail'} · {presets.variants.length} presets</span>
    </>
  );
}
`,
  );

  const tsc = run('pnpm', ['exec', 'tsc', '-p', 'tsconfig.json'], app);
  console.log('types: ok');

  // 4. the stylesheets a consumer imports must exist on disk
  const required = [
    '@patricktabar/redrick-tokens/tokens.css',
    '@patricktabar/redrick-tokens/density.css',
    '@patricktabar/redrick-react/styles.css',
    '@patricktabar/redrick-react/button/styles.css',
    '@patricktabar/redrick-react-charts/styles.css',
  ];
  for (const specifier of required) {
    const parts = specifier.split('/');
    const name = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
    const rest = specifier.startsWith('@') ? parts.slice(2) : parts.slice(1);
    const pkgDir = join(app, 'node_modules', name);
    const manifest = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
    const subpath = `./${rest.join('/')}`;
    const target = manifest.exports?.[subpath];
    const file = typeof target === 'string' ? target : target?.default ?? target?.import;
    if (!file) throw new Error(`${specifier} is not in the export map`);
    if (!existsSync(join(pkgDir, file))) throw new Error(`${specifier} points at ${file}, which is missing`);
  }
  console.log('stylesheets: ok');

  console.log(`consumer check: ok (${PUBLISHED.length} packages, types + stylesheets)`);
  if (tsc.trim()) console.log(tsc.slice(0, 400));
} catch (error) {
  failed = true;
  console.error(`consumer check: FAILED\n${error.stderr ?? error.message}`);
} finally {
  if (!failed && process.env.KEEP !== '1') rmSync(work, { recursive: true, force: true });
  else console.log(`kept ${work}`);
}
process.exit(failed ? 1 : 0);
