#!/usr/bin/env node
/**
 * Clean-room check: does the *packed* MCP work when the monorepo is not around?
 *
 * The unit tests and the transport test run against the checkout, where every sibling package is a
 * directory next door. An install from npm has no `packages/` tree — and that is exactly how the
 * presets bug shipped twice: `redrick-tokens` declared `files: ["dist"]`, the MCP resolved
 * `../../redrick-tokens/presets/manifest.json`, and every install answered ENOENT.
 *
 * So: `npm pack` the four packages the server depends on, install those tarballs into an empty
 * directory with overrides pinning every @patricktabar dependency to its local tarball, spawn the
 * real stdio server from `node_modules`, and call the preset tools.
 *
 *   node tools/cleanroom-mcp.mjs
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES = ['redrick-tokens', 'redrick-themes', 'redrick-react', 'redrick-mcp'];
const SCOPE = '@patricktabar/';
const REGISTRY = 'https://registry.npmjs.org/';

const log = (line) => console.log(line);
const fail = (message) => {
  console.error(`\n✗ clean-room check failed: ${message}\n`);
  process.exit(1);
};

const version = JSON.parse(readFileSync(join(ROOT, 'packages/redrick-mcp/package.json'), 'utf8')).version;
const work = mkdtempSync(join(tmpdir(), 'rdk-cleanroom-'));
log(`clean-room: ${work} (version ${version})`);

try {
  // 1. pack the packages the server reads from at runtime
  const tarballs = {};
  for (const name of PACKAGES) {
    const dir = join(ROOT, 'packages', name);
    if (!existsSync(join(dir, 'dist'))) fail(`packages/${name}/dist is missing — run \`pnpm build\` first`);
    const output = execFileSync('npm', ['pack', '--pack-destination', work, '--registry', REGISTRY], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const file = output.trim().split('\n').pop();
    if (!file || !existsSync(join(work, file))) fail(`npm pack produced no tarball for ${name}`);
    tarballs[`${SCOPE}${name}`] = join(work, file);
    log(`  packed ${name} → ${file}`);
  }

  // 2. an empty project that installs only the tarballs
  const project = join(work, 'project');
  execFileSync('mkdir', ['-p', project]);
  const overrides = Object.fromEntries(Object.entries(tarballs).map(([name, path]) => [name, `file:${path}`]));
  writeFileSync(
    join(project, 'package.json'),
    `${JSON.stringify(
      {
        name: 'rdk-cleanroom',
        private: true,
        type: 'module',
        dependencies: {
          [`${SCOPE}redrick-mcp`]: `file:${tarballs[`${SCOPE}redrick-mcp`]}`,
          react: '19.0.0',
          'react-dom': '19.0.0',
        },
        overrides,
      },
      null,
      2,
    )}\n`,
  );
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--registry', REGISTRY], {
    cwd: project,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  log('  installed the tarballs in an empty project');

  // 3. the server, from node_modules, as a client would start it
  const bin = join(project, 'node_modules', SCOPE, 'redrick-mcp', 'dist', 'bin.js');
  if (!existsSync(bin)) fail(`installed package has no dist/bin.js (${bin})`);

  const child = spawn(process.execPath, [bin], { cwd: project, stdio: ['pipe', 'pipe', 'pipe'] });
  let buffer = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  const call = (id, method, params) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`no reply to ${method} (id ${id}); stderr: ${stderr.slice(-400)}`)), 30_000);
      const onData = (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim().startsWith('{')) continue;
          let message;
          try {
            message = JSON.parse(line);
          } catch {
            continue;
          }
          if (message.id !== id) continue;
          clearTimeout(timer);
          child.stdout.off('data', onData);
          resolve(message);
        }
      };
      child.stdout.on('data', onData);
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) })}\n`);
    });

  const text = (message) => {
    const result = message.result ?? {};
    if (result.isError) return { error: JSON.stringify(result.content ?? result) };
    const content = result.content ?? [];
    return { text: content.map((part) => part.text ?? '').join('') };
  };

  const tools = async (name, args, id) => {
    const message = await call(id, 'tools/call', { name, arguments: args ?? {} });
    const { text: body, error } = text(message);
    if (error) fail(`${name} returned an error: ${error.slice(0, 400)}`);
    if (!body || body.trim() === '') fail(`${name} answered with nothing`);
    if (/ENOENT|Cannot find module|no such file/i.test(body)) fail(`${name} cannot read its data on an install: ${body.slice(0, 300)}`);
    log(`  ${name} ok (${body.length} chars)`);
    return body;
  };

  const run = async () => {
    await call(1, 'initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'cleanroom', version: '0' },
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

    const presets = await tools('list_presets', {}, 2);
    if (!/"count":\s*[1-9]/.test(presets)) fail(`list_presets reported no presets — got: ${presets.slice(0, 200)}`);
    // list_presets groups by family and does not expose variant ids; the consumer's ratified theme
    // is atelier-light, so that is the id a real client would reach for.
    await tools('get_preset', { id: 'atelier-light' }, 3);
    await tools('generate_theme', { neutral: '#71717a', accent: '#4f46e5', scheme: 'light' }, 4);
    await tools('audit_theme', { neutral: '#71717a', accent: '#4f46e5', scheme: 'light' }, 5);
  };

  run()
    .then(() => {
      child.kill();
      log(`\n✓ clean-room ok: the packed server answers list_presets, get_preset, generate_theme and audit_theme from an npm-style install`);
      rmSync(work, { recursive: true, force: true });
    })
    .catch((error) => {
      child.kill();
      fail(error.message);
    });
} catch (error) {
  rmSync(work, { recursive: true, force: true });
  fail(error.message);
}
