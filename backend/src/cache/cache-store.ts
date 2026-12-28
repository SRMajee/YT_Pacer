export interface CacheStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  mget<T>(keys: string[]): Promise<Record<string, T | null>>;
  mset<T>(entries: Array<{ key: string; value: T; ttlSeconds: number }>): Promise<void>;
}
