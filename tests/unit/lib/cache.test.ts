import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

describe('cache', () => {
  let dir: string;
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'bioscope-cache-'));
    process.env.BIOSCOPE_CACHE_DIR = dir;
  });
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('stores and retrieves a value within TTL', async () => {
    const { cacheGet, cacheSet } = await import('../../../src/lib/cache.js');
    await cacheSet('uniprot', 'k1', { hello: 'world' }, 60_000);
    expect(await cacheGet('uniprot', 'k1')).toEqual({ hello: 'world' });
  });

  it('returns undefined after TTL expiry', async () => {
    const { cacheGet, cacheSet } = await import('../../../src/lib/cache.js');
    await cacheSet('uniprot', 'k2', { stale: true }, -1);
    expect(await cacheGet('uniprot', 'k2')).toBeUndefined();
  });
});
