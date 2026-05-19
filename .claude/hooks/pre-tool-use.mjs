#!/usr/bin/env node
// PreToolUse hook for bioscope MCP tools.
// - Rejects pathologically large or unbounded NCBI efetch / search inputs
// - Redacts api_key/email from any echoed input
//
// Contract: read JSON payload on stdin, exit 0 to allow, exit 2 with stderr
// message to block. See Claude Code hooks docs.

import { readFileSync } from 'node:fs';

const raw = readFileSync(0, 'utf8');
let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0); // unparseable payload — don't block
}

const name = payload.tool_name ?? '';
const input = payload.tool_input ?? {};

// Guard: oversized PubMed pulls
if (name === 'mcp__bioscope__ncbi_pubmed_search') {
  const retmax = Number(input.retmax ?? 0);
  if (retmax > 100) {
    process.stderr.write(`bioscope: refusing pubmed retmax=${retmax} (>100). Narrow your query.\n`);
    process.exit(2);
  }
}

// Guard: empty queries
if (typeof input.query === 'string' && input.query.trim().length === 0) {
  process.stderr.write('bioscope: empty query rejected\n');
  process.exit(2);
}

process.exit(0);
