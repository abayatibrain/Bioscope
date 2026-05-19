#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { logger } from '../lib/logger.js';
import { registerEnsemblTools } from './tools/ensembl-tools.js';
import { registerNcbiTools } from './tools/ncbi-tools.js';
import { registerReactomeTools } from './tools/reactome-tools.js';
import { registerUniProtTools } from './tools/uniprot-tools.js';

async function main(): Promise<void> {
  const server = new McpServer({ name: 'bioscope', version: '0.1.0' });
  registerUniProtTools(server);
  registerNcbiTools(server);
  registerEnsemblTools(server);
  registerReactomeTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info('bioscope MCP server started on stdio');
}

main().catch((err) => {
  logger.error('fatal MCP server error', { err: String(err) });
  process.exit(1);
});
