#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.ts';

const server = createServer();
const transport = new StdioServerTransport();

// stderr, never stdout: stdout carries the protocol.
console.error('redrick-mcp ready on stdio');

await server.connect(transport).catch((error: unknown) => {
  console.error('redrick-mcp failed:', (error as Error).message);
  process.exit(1);
});
