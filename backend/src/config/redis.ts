import Redis from 'ioredis';
import { config } from './index';

let client: Redis | undefined;

export function getRedis(): Redis | undefined {
  if (!config.redisUrl) return undefined;
  if (!client) {
    client = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
    client.on('error', (e) => console.error('[Redis]', e.message));
  }
  return client;
}

/**
 * Acquire a short-lived lock. Returns true if acquired.
 */
export async function acquireLock(key: string, ttlSeconds: number): Promise<boolean> {
  const r = getRedis();
  if (!r) return true;
  try {
    await r.connect().catch(() => undefined);
    const res = await r.set(key, '1', 'EX', ttlSeconds, 'NX');
    return res === 'OK';
  } catch {
    return false;
  }
}

export async function releaseLock(key: string): Promise<void> {
  const r = getRedis();
  if (!r) return;
  await r.del(key).catch(() => undefined);
}
