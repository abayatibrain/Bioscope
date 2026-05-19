import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

// Read process.env directly (not via env()), so tests that mutate
// BIOSCOPE_CACHE_DIR after module import are still honored.
function cacheDir(): string {
  return process.env.BIOSCOPE_CACHE_DIR ?? join(process.cwd(), '.bioscope', 'cache');
}

function keyToPath(namespace: string, key: string): string {
  const hash = createHash('sha256').update(key).digest('hex');
  return join(cacheDir(), namespace, `${hash.slice(0, 2)}/${hash}.json`);
}

export async function cacheGet<T>(namespace: string, key: string): Promise<T | undefined> {
  const path = keyToPath(namespace, key);
  try {
    const raw = await readFile(path, 'utf8');
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (entry.expiresAt < Date.now()) return undefined;
    return entry.value;
  } catch {
    return undefined;
  }
}

export async function cacheSet<T>(
  namespace: string,
  key: string,
  value: T,
  ttlMs: number,
): Promise<void> {
  const path = keyToPath(namespace, key);
  await mkdir(dirname(path), { recursive: true });
  const entry: CacheEntry<T> = { expiresAt: Date.now() + ttlMs, value };
  await writeFile(path, JSON.stringify(entry));
}
