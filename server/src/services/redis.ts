import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

redis.on('connect', () => {
  console.log('Connected to Redis');
});

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const data = await redis.get(key);
    if (!data) return null;
    try {
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  },

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const data = JSON.stringify(value);
    if (ttlSeconds) {
      await redis.setex(key, ttlSeconds, data);
    } else {
      await redis.set(key, data);
    }
  },

  async del(key: string): Promise<void> {
    await redis.del(key);
  },

  async delPattern(pattern: string): Promise<void> {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  },
};

export const CacheKeys = {
  vitalRealtime: 'vital:realtime',
  dashboardMetrics: 'dashboard:metrics',
  dashboardRiskDist: 'dashboard:risk_distribution',
  dashboardDeviceStats: 'dashboard:device_stats',
  alertsCount: 'alerts:count',
  alertsList: 'alerts:list',
  alertsDetail: 'alerts:detail',
};

export const CacheTTL = {
  vitalRealtime: 60,
  dashboardMetrics: 30,
  dashboardRiskDist: 30,
  dashboardDeviceStats: 60,
  alertsCount: 10,
  alertsList: 10,
  alertsDetail: 10,
};

export default redis;
