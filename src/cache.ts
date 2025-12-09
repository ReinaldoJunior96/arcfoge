import Redis from "ioredis";
import { cacheHits, cacheMisses } from "./metrics";

const url = process.env.REDIS_URL || "redis://localhost:6379";
export const redis = new Redis(url, { maxRetriesPerRequest: null });

export async function cacheGet<T = unknown>(keyspace: string, key: string): Promise<T | null> {
  const val = await redis.get(`${keyspace}:${key}`);
  if (val) {
    cacheHits.labels(keyspace).inc();
    return JSON.parse(val) as T;
  }
  cacheMisses.labels(keyspace).inc();
  return null;
}

export async function cacheSet(keyspace: string, key: string, value: unknown, ttlSec = 60) {
  await redis.set(`${keyspace}:${key}`, JSON.stringify(value), "EX", ttlSec);
}
