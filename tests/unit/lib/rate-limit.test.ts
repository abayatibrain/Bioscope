import { describe, expect, it } from 'vitest';
import { acquire, configureBucket } from '../../../src/lib/rate-limit.js';

describe('rate-limit', () => {
  it('no-ops for unconfigured hosts', async () => {
    await expect(acquire('unknown.example')).resolves.toBeUndefined();
  });

  it('throttles when capacity exhausted', async () => {
    configureBucket('test.example', 2);
    const start = Date.now();
    await acquire('test.example');
    await acquire('test.example');
    await acquire('test.example');
    const elapsed = Date.now() - start;
    expect(elapsed).toBeGreaterThan(200);
  });
});
