import { describe, it } from 'vitest';

// Spawns dist/mcp/server.js, opens an MCP client over stdio, calls each
// registered tool with a known-good input, asserts the response shape.
// Skipped by default — requires built output + network access.

describe.skip('MCP stdio roundtrip (integration)', () => {
  it('lists and invokes every bioscope tool', async () => {
    // TODO: use @modelcontextprotocol/sdk client + StdioClientTransport
    // to spawn `node dist/mcp/server.js`, list tools, call each.
  });
});
