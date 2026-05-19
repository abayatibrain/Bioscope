// Vitest global setup: redirect the disk cache to a per-process temp dir so
// stubbed-fetch responses in unit tests can't poison the real ./.bioscope/cache
// that the MCP server reads from.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll } from 'vitest';

let dir: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'bioscope-test-cache-'));
  process.env.BIOSCOPE_CACHE_DIR = dir;
});

afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});
