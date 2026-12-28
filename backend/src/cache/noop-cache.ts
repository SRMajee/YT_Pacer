import type { CacheStore } from "./cache-store.js";

/**
 * Phase 1 no-op cache implementation.
 * All reads miss and all writes are no-ops, keeping Phase 2 KV/Redis wiring trivial.
 */
export class NoopCacheStore implements CacheStore {
  async get<T>(_key: string): Promise<T | null> {
    return null;
  }

  async set<T>(_key: string, _value: T, _ttlSeconds: number): Promise<void> {
    // No-op in Phase 1
  }

  async mget<T>(keys: string[]): Promise<Record<string, T | null>> {
    const result: Record<string, T | null> = {};
    for (const key of keys) {
      result[key] = null;
    }
    return result;
  }

  async mset<T>(_entries: Array<{ key: string; value: T; ttlSeconds: number }>): Promise<void> {
    // No-op in Phase 1
  }
}
