import type { CacheStore } from "./cache-store.js";

/**
 * Cloudflare KV-backed CacheStore with fail-open error handling.
 * If KV throws (e.g. daily free-tier write limit reached), operations
 * log a warning and return null / continue silently.
 */
export class KvCacheStore implements CacheStore {
  private readonly kv: KVNamespace;

  constructor(kv: KVNamespace) {
    this.kv = kv;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.kv.get<T>(key, "json");
      return value ?? null;
    } catch (err) {
      console.warn(`KvCacheStore.get failed for key "${key}":`, err);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    try {
      await this.kv.put(key, JSON.stringify(value), {
        expirationTtl: Math.max(60, ttlSeconds),
      });
    } catch (err) {
      console.warn(`KvCacheStore.set failed for key "${key}":`, err);
    }
  }

  async mget<T>(keys: string[]): Promise<Record<string, T | null>> {
    const entries = await Promise.all(
      keys.map(async (key) => [key, await this.get<T>(key)] as const)
    );
    return Object.fromEntries(entries);
  }

  async mset<T>(
    entries: Array<{ key: string; value: T; ttlSeconds: number }>
  ): Promise<void> {
    await Promise.all(
      entries.map((entry) => this.set(entry.key, entry.value, entry.ttlSeconds))
    );
  }
}
