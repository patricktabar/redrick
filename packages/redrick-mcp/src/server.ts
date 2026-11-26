import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { handlers } from './tools.ts';

const text = (result: { content: { type: 'text'; text: string }[] }) => result.content[0]?.text ?? '';

/**
 * Builds the server without a transport, so the same instance is used for stdio and for tests.
 * Tool descriptions are written for an agent: what the tool answers, not how it is implemented.
 */
export function createServer() {
  const server = new McpServer({ name: 'redrick', version: '0.1.0' });

  server.registerTool(
    'list_families',
    {
      title: 'List Redrick component families',
      description:
        'Lists the component families this design system ships with their tier, status, parts and import specifier. Filter by tier (A-D) or status (planned | styled | tested).',
      inputSchema: { tier: z.string().optional(), status: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.list_families(args)) }] }),
  );

  server.registerTool(
    'get_family',
    {
      title: 'Describe one component family',
      description:
        'Returns the parts, React Aria exports, styling axes, documented CSS variables and import paths for one family id (e.g. "button", "date-picker").',
      inputSchema: { id: z.string() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.get_family(args)) }] }),
  );

  server.registerTool(
    'list_tokens',
    {
      title: 'List design tokens',
      description:
        'Lists CSS custom properties from the built token sheet with their values. Pass a prefix such as "color", "space", "font" or "tone-accent" to narrow the result.',
      inputSchema: { prefix: z.string().optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.list_tokens(args)) }] }),
  );

  server.registerTool(
    'generate_theme',
    {
      title: 'Generate a theme from two brand colours',
      description:
        'Builds OKLCH ramps for every tone from a neutral and an accent colour, audits text contrast, and returns a CSS block scoped to [data-rdk-theme].',
      inputSchema: { neutral: z.string(), accent: z.string(), scheme: z.enum(['light', 'dark']).optional() },
    },
    async (args) => ({ content: [{ type: 'text', text: text(handlers.generate_theme(args)) }] }),
  );

  return server;
}
