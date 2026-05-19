import { describe, expect, it } from 'vitest';
import { HttpError } from '../../../src/lib/errors.js';
import { withRetry } from '../../../src/lib/retry.js';

describe('withRetry', () => {
  it('returns value on first success', async () => {
    const result = await withRetry(async () => 42);
    expect(result).toBe(42);
  });

  it('retries on 5xx and eventually succeeds', async () => {
    let n = 0;
    const result = await withRetry(
      async () => {
        n++;
        if (n < 3) throw new HttpError(503, 'https://x');
        return 'ok';
      },
      { baseDelayMs: 1, maxDelayMs: 5, maxAttempts: 4 },
    );
    expect(result).toBe('ok');
    expect(n).toBe(3);
  });

  it('does not retry on 4xx (other than 429)', async () => {
    let n = 0;
    await expect(
      withRetry(
        async () => {
          n++;
          throw new HttpError(400, 'https://x');
        },
        { baseDelayMs: 1, maxAttempts: 4 },
      ),
    ).rejects.toBeInstanceOf(HttpError);
    expect(n).toBe(1);
  });
});
