import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KvCacheStore } from "./kv-cache.ts";

function createMockKv(overrides?: Partial<KVNamespace>): {
  kv: KVNamespace;
  putCalls: Array<{ key: string; value: string; options?: KVNamespacePutOptions }>;
} {
  const store = new Map<string, string>();
  const putCalls: Array<{ key: string; value: string; options?: KVNamespacePutOptions }> = [];

  const kv = {
    async get(key: string, type?: string) {
      const raw = store.get(key);
      if (raw === undefined) return null;
      return type === "json" ? JSON.parse(raw) : raw;
    },
    async put(key: string, value: string, options?: KVNamespacePutOptions) {
      putCalls.push({ key, value, options });
      store.set(key, value);
    },
    async delete() {},
    async list() {
      return { keys: [], list_complete: true, cacheStatus: null };
    },
    async getWithMetadata() {
      return { value: null, metadata: null, cacheStatus: null };
    },
    ...overrides,
  } as unknown as KVNamespace;

  return { kv, putCalls };
}

describe("KvCacheStore", () => {
  it("returns null on cache miss", async () => {
    const { kv } = createMockKv();
    const cache = new KvCacheStore(kv);

    const result = await cache.get("playlist:v1:missing");
    assert.equal(result, null);
  });

  it("writes with minimum 60s TTL and returns value on cache hit", async () => {
    const { kv, putCalls } = createMockKv();
    const cache = new KvCacheStore(kv);

    await cache.set("playlist:v1:abc", { title: "Test" }, 30);
    assert.equal(putCalls.length, 1);
    assert.deepEqual(putCalls[0], {
      key: "playlist:v1:abc",
      value: JSON.stringify({ title: "Test" }),
      options: { expirationTtl: 60 },
    });

    const hit = await cache.get<{ title: string }>("playlist:v1:abc");
    assert.deepEqual(hit, { title: "Test" });
  });

  it("fails open when KV get or put throws", async () => {
    const { kv } = createMockKv({
      async get() {
        throw new Error("KV read error");
      },
      async put() {
        throw new Error("KV daily write limit exceeded");
      },
    });
    const cache = new KvCacheStore(kv);

    const getResult = await cache.get("playlist:v1:err");
    assert.equal(getResult, null);

    await assert.doesNotReject(cache.set("playlist:v1:err", { ok: true }, 21600));
  });
});
