import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The unit tests call handlers directly, which says nothing about whether the published bin boots:
 * a missing dependency or a bad import path is invisible until a client connects. This spawns the
 * real stdio server and speaks JSON-RPC to it.
 */
const bin = join(process.cwd(), 'dist', 'bin.js');
const entry = existsSync(bin) ? bin : join(process.cwd(), 'src', 'bin.ts');
const args = entry.endsWith('.ts') ? ['--experimental-strip-types', entry] : [entry];

const rpc = (id: number, method: string, params?: unknown) =>
  `${JSON.stringify({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) })}\n`;

describe('stdio transport', () => {
  it('initialises, lists every tool and answers a call', async () => {
    const child = spawn(process.execPath, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let buffer = '';
    const waitFor = (id: number) =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`no reply to ${id}: ${buffer.slice(-200)}`)), 60_000);
        const onData = (chunk: Buffer) => {
          buffer += chunk.toString();
          for (const line of buffer.split('\n')) {
            if (!line.trim().startsWith('{')) continue;
            const message = JSON.parse(line) as { id?: number };
            if (message.id !== id) continue;
            clearTimeout(timer);
            child.stdout.off('data', onData);
            buffer = '';
            resolve(message as Record<string, unknown>);
          }
        };
        child.stdout.on('data', onData);
      });

    try {
      child.stdin.write(
        rpc(1, 'initialize', {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'smoke', version: '0' },
        }),
      );
      const init = (await waitFor(1)) as { result: { serverInfo: { name: string }; instructions?: string } };
      expect(init.result.serverInfo.name).toBe('redrick');
      expect(init.result.instructions).toContain('AGENTS.md');
      expect(init.result.instructions).toContain('DESIGN.md');

      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
      child.stdin.write(rpc(3, 'tools/list'));
      const list = (await waitFor(3)) as { result: { tools: { name: string; description: string }[] } };
      expect(list.result.tools).toHaveLength(22);
      const names = list.result.tools.map((t: { name: string }) => t.name);
      expect(names).toContain('search_docs');
      expect(names).toContain('get_agents_md');
      expect(names).toContain('get_design_md');
      expect(names).toContain('get_parity');
      expect(names).toContain('plan_page');
      expect(names).toContain('check_plan');
      expect(names).toContain('migrate_html');
      expect(list.result.tools.map((tool) => tool.name)).toContain('check_snippet');
      const listFamiliesTool = list.result.tools.find((tool) => tool.name === 'list_families');
      expect(listFamiliesTool?.description).toContain('built | tested');
      expect(listFamiliesTool?.description).not.toMatch(/planned|styled/);

      child.stdin.write(rpc(4, 'tools/call', { name: 'get_token', arguments: { name: 'color-bg-canvas' } }));
      const call = (await waitFor(4)) as { result: { content: { text: string }[] } };
      const payload = JSON.parse(call.result.content[0]!.text) as { name: string };
      expect(payload.name).toBe('--rdk-color-bg-canvas');
    } finally {
      child.kill();
    }
  }, 120_000);
});
