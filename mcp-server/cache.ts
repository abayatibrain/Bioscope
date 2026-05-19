import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const CACHE_ROOT = process.env.BIOSCOPE_MCP_CACHE_DIR ?? join(process.cwd(), 'data', 'cache');
const TTL_MS = 24 * 60 * 60 * 1000;

interface Entry<T> {
  expiresAt: number;
  value: T;
}

function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

function pathFor(namespace: string, key: string): string {
  const h = hashKey(key);
  return join(CACHE_ROOT, namespace, h.slice(0, 2), `${h}.json`);
}

export async function memo<T>(namespace: string, key: string, produce: () => Promise<T>): Promise<T> {
  const file = pathFor(namespace, key);
  try {
    const raw = await readFile(file, 'utf8');
    const entry = JSON.parse(raw) as Entry<T>;
    if (entry.expiresAt > Date.now()) return entry.value;
  } catch {
    // miss
  }
  const value = await produce();
  try {
    await mkdir(dirname(file), { recursive: true });
    const entry: Entry<T> = { expiresAt: Date.now() + TTL_MS, value };
    await writeFile(file, JSON.stringify(entry));
  } catch {
    // best-effort cache write
  }
  return value;
}
