import { type ApiName, CACHE_TTL_MS, DEFAULT_TIMEOUT_MS, USER_AGENT_PREFIX } from '../config/constants.js';
import { env } from '../config/env.js';
import { cacheGet, cacheSet } from './cache.js';
import { HttpError, RateLimitError } from './errors.js';
import { logger } from './logger.js';
import { acquire } from './rate-limit.js';
import { withRetry } from './retry.js';

export interface FetchOptions {
  api: ApiName;
  host: string;
  path: string;
  query?: Record<string, string | number | undefined>;
  headers?: Record<string, string>;
  method?: 'GET' | 'POST';
  body?: string;
  acceptJson?: boolean;
  cache?: boolean;
}

function buildUrl(base: string, path: string, query?: FetchOptions['query']): string {
  const url = new URL(path, base.endsWith('/') ? base : `${base}/`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function apiFetch<T>(baseUrl: string, opts: FetchOptions): Promise<T> {
  const url = buildUrl(baseUrl, opts.path, opts.query);
  const cacheKey = `${opts.method ?? 'GET'} ${url}`;

  if (opts.cache !== false && (opts.method ?? 'GET') === 'GET') {
    const hit = await cacheGet<T>(opts.api, cacheKey);
    if (hit !== undefined) {
      logger.debug('cache hit', { api: opts.api, url });
      return hit;
    }
  }

  const contact = env().BIOSCOPE_CONTACT_EMAIL;
  const headers: Record<string, string> = {
    'User-Agent': contact ? `${USER_AGENT_PREFIX} (${contact})` : USER_AGENT_PREFIX,
    ...(opts.acceptJson === false ? {} : { Accept: 'application/json' }),
    ...opts.headers,
  };

  const result = await withRetry(async () => {
    await acquire(opts.host);
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: opts.method ?? 'GET',
        headers,
        signal: controller.signal,
        ...(opts.body !== undefined ? { body: opts.body } : {}),
      });
      if (res.status === 429) {
        const ra = Number(res.headers.get('retry-after') ?? '1') * 1000;
        throw new RateLimitError(ra, opts.host);
      }
      if (!res.ok) {
        const body = await res.text().catch(() => undefined);
        throw new HttpError(res.status, url, body);
      }
      return (opts.acceptJson === false ? await res.text() : await res.json()) as T;
    } finally {
      clearTimeout(t);
    }
  });

  if (opts.cache !== false && (opts.method ?? 'GET') === 'GET') {
    await cacheSet(opts.api, cacheKey, result, CACHE_TTL_MS[opts.api]);
  }
  return result;
}
