#!/usr/bin/env node
// PostToolUse hook for bioscope MCP tools.
// Appends an audit line to .bioscope/audit/tool-use.jsonl with tool name,
// input keys, and approximate response size — useful for telemetry without
// persisting full payloads.

import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { readFileSync } from 'node:fs';

const raw = readFileSync(0, 'utf8');
let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

const entry = {
  ts: new Date().toISOString(),
  tool: payload.tool_name ?? '',
  input_keys: Object.keys(payload.tool_input ?? {}),
  response_chars: JSON.stringify(payload.tool_response ?? '').length,
};

const auditPath = '.bioscope/audit/tool-use.jsonl';
try {
  mkdirSync(dirname(auditPath), { recursive: true });
  appendFileSync(auditPath, `${JSON.stringify(entry)}\n`);
} catch {
  // never fail a tool call due to audit
}
process.exit(0);
