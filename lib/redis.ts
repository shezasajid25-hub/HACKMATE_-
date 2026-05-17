import { Redis } from "@upstash/redis";

// Initialize Redis client with Upstash credentials
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Cache key prefixes for different entities
export const CACHE_KEYS = {
  EVENT: "event:",
  EVENTS_LIST: "events:list:",
  EVENTS_NEARBY: "events:nearby:",
  USER: "user:",
  USER_PROFILE: "user:profile:",
  USER_SKILLS: "user:skills:",
  TEAM: "team:",
  TEAM_MEMBERS: "team:members:",
  NOTIFICATIONS: "notifications:",
  RATE_LIMIT: "rate_limit:",
} as const;

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 900, // 15 minutes
  VERY_LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
} as const;

/**
 * Cache utility functions
 */
export const cache = {
  /**
   * Get a value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await redis.get(key);
      return value as T | null;
    } catch (error) {
      console.error("Redis GET error:", error);
      return null;
    }
  },

  /**
   * Set a value in cache with TTL
   */
  async set(key: string, value: unknown, ttl: number = CACHE_TTL.MEDIUM): Promise<boolean> {
    try {
      await redis.setex(key, ttl, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Redis SET error:", error);
      return false;
    }
  },

  /**
   * Delete a key from cache
   */
  async del(key: string | string[]): Promise<boolean> {
    try {
      if (Array.isArray(key)) {
        await redis.del(...key);
      } else {
        await redis.del(key);
      }
      return true;
    } catch (error) {
      console.error("Redis DEL error:", error);
      return false;
    }
  },

  /**
   * Delete all keys matching a pattern
   */
  async delPattern(pattern: string): Promise<boolean> {
    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
      return true;
    } catch (error) {
      console.error("Redis DEL pattern error:", error);
      return false;
    }
  },

  /**
   * Check if a key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error("Redis EXISTS error:", error);
      return false;
    }
  },

  /**
   * Increment a counter (useful for rate limiting)
   */
  async incr(key: string): Promise<number> {
    try {
      return await redis.incr(key);
    } catch (error) {
      console.error("Redis INCR error:", error);
      return 0;
    }
  },

  /**
   * Set expiration on a key
   */
  async expire(key: string, seconds: number): Promise<boolean> {
    try {
      await redis.expire(key, seconds);
      return true;
    } catch (error) {
      console.error("Redis EXPIRE error:", error);
      return false;
    }
  },

  /**
   * Get multiple keys at once
   */
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    try {
      if (keys.length === 0) return [];
      const values = await redis.mget(...keys);
      return values as (T | null)[];
    } catch (error) {
      console.error("Redis MGET error:", error);
      return keys.map(() => null);
    }
  },

  /**
   * Set multiple keys at once
   */
  async mset(entries: Record<string, unknown>): Promise<boolean> {
    try {
      const pipeline = redis.pipeline();
      Object.entries(entries).forEach(([key, value]) => {
        pipeline.set(key, JSON.stringify(value));
      });
      await pipeline.exec();
      return true;
    } catch (error) {
      console.error("Redis MSET error:", error);
      return false;
    }
  },
};

/**
 * Event-specific cache functions
 */
export const eventCache = {
  async set(eventId: string, event: unknown, ttl: number = CACHE_TTL.MEDIUM) {
    return cache.set(`${CACHE_KEYS.EVENT}${eventId}`, event, ttl);
  },

  async get(eventId: string) {
    return cache.get(`${CACHE_KEYS.EVENT}${eventId}`);
  },

  async invalidate(eventId: string) {
    return cache.del(`${CACHE_KEYS.EVENT}${eventId}`);
  },

  async setList(filters: string, events: unknown[], ttl: number = CACHE_TTL.SHORT) {
    return cache.set(`${CACHE_KEYS.EVENTS_LIST}${filters}`, events, ttl);
  },

  async getList(filters: string) {
    return cache.get(`${CACHE_KEYS.EVENTS_LIST}${filters}`);
  },

  async setNearby(
    lat: number,
    lng: number,
    radius: number,
    events: unknown[],
    ttl: number = CACHE_TTL.SHORT
  ) {
    const key = `${CACHE_KEYS.EVENTS_NEARBY}${lat}:${lng}:${radius}`;
    return cache.set(key, events, ttl);
  },

  async getNearby(lat: number, lng: number, radius: number) {
    const key = `${CACHE_KEYS.EVENTS_NEARBY}${lat}:${lng}:${radius}`;
    return cache.get(key);
  },

  async invalidateAll() {
    await cache.delPattern(`${CACHE_KEYS.EVENT}*`);
    await cache.delPattern(`${CACHE_KEYS.EVENTS_LIST}*`);
    await cache.delPattern(`${CACHE_KEYS.EVENTS_NEARBY}*`);
  },
};

/**
 * User-specific cache functions
 */
export const userCache = {
  async set(userId: string, user: unknown, ttl: number = CACHE_TTL.LONG) {
    return cache.set(`${CACHE_KEYS.USER_PROFILE}${userId}`, user, ttl);
  },

  async get(userId: string) {
    return cache.get(`${CACHE_KEYS.USER_PROFILE}${userId}`);
  },

  async setSkills(userId: string, skills: unknown[], ttl: number = CACHE_TTL.LONG) {
    return cache.set(`${CACHE_KEYS.USER_SKILLS}${userId}`, skills, ttl);
  },

  async getSkills(userId: string) {
    return cache.get(`${CACHE_KEYS.USER_SKILLS}${userId}`);
  },

  async invalidate(userId: string) {
    await cache.del([`${CACHE_KEYS.USER_PROFILE}${userId}`, `${CACHE_KEYS.USER_SKILLS}${userId}`]);
  },

  async invalidateAll() {
    await cache.delPattern(`${CACHE_KEYS.USER}*`);
  },
};

/**
 * Team-specific cache functions
 */
export const teamCache = {
  async set(teamId: string, team: unknown, ttl: number = CACHE_TTL.MEDIUM) {
    return cache.set(`${CACHE_KEYS.TEAM}${teamId}`, team, ttl);
  },

  async get(teamId: string) {
    return cache.get(`${CACHE_KEYS.TEAM}${teamId}`);
  },

  async setMembers(teamId: string, members: unknown[], ttl: number = CACHE_TTL.MEDIUM) {
    return cache.set(`${CACHE_KEYS.TEAM_MEMBERS}${teamId}`, members, ttl);
  },

  async getMembers(teamId: string) {
    return cache.get(`${CACHE_KEYS.TEAM_MEMBERS}${teamId}`);
  },

  async invalidate(teamId: string) {
    await cache.del([`${CACHE_KEYS.TEAM}${teamId}`, `${CACHE_KEYS.TEAM_MEMBERS}${teamId}`]);
  },

  async invalidateAll() {
    await cache.delPattern(`${CACHE_KEYS.TEAM}*`);
  },
};

/**
 * Rate limiting functions
 */
export const rateLimit = {
  /**
   * Check and increment rate limit counter
   * Returns the current count and whether the limit is exceeded
   */
  async check(
    identifier: string,
    limit: number,
    windowSeconds: number
  ): Promise<{ count: number; exceeded: boolean; resetAt: Date }> {
    const key = `${CACHE_KEYS.RATE_LIMIT}${identifier}`;

    try {
      const count = await cache.incr(key);

      // Set expiration on first request
      if (count === 1) {
        await cache.expire(key, windowSeconds);
      }

      const resetAt = new Date(Date.now() + windowSeconds * 1000);

      return {
        count,
        exceeded: count > limit,
        resetAt,
      };
    } catch (error) {
      console.error("Rate limit check error:", error);
      // Fail open - allow request if Redis is down
      return {
        count: 0,
        exceeded: false,
        resetAt: new Date(Date.now() + windowSeconds * 1000),
      };
    }
  },

  async reset(identifier: string): Promise<boolean> {
    return cache.del(`${CACHE_KEYS.RATE_LIMIT}${identifier}`);
  },
};

export default redis;
