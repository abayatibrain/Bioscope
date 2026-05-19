import { HttpError, RateLimitError } from './errors.js';
import { logger } from './logger.js';

export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

const DEFAULTS: RetryOptions = { maxAttempts: 4, baseDelayMs: 500, maxDelayMs: 8_000 };

export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: Partial<RetryOptions> = {},
): Promise<T> {
  const { maxAttempts, baseDelayMs, maxDelayMs } = { ...DEFAULTS, ...opts };
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isRetryable(err) || attempt === maxAttempts) throw err;
      const delay = computeDelay(err, attempt, baseDelayMs, maxDelayMs);
      logger.warn('retrying after error', { attempt, delay, err: String(err) });
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

function isRetryable(err: unknown): boolean {
  if (err instanceof RateLimitError) return true;
  if (err instanceof HttpError) return err.status >= 500 || err.status === 429;
  return err instanceof Error && /ECONN|ETIMEDOUT|ENOTFOUND/.test(err.message);
}

function computeDelay(err: unknown, attempt: number, base: number, max: number): number {
  if (err instanceof RateLimitError) return Math.min(err.retryAfterMs, max);
  const expo = Math.min(max, base * 2 ** (attempt - 1));
  return expo / 2 + Math.random() * (expo / 2);
}
