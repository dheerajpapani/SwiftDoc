import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

/**
 * Standard Rate Limiter for AI Generation
 * Limit: 5 requests per 10 minutes per identifier
 */
export const generateRatelimit = new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    analytics: true,
    prefix: "swiftdoc_generate",
});

/**
 * Global Rate Limiter for Core APIs (Projects, User)
 * Limit: 60 requests per 1 minute
 */
export const coreApiRatelimit = new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(60, "1 m"),
    analytics: false,
    prefix: "swiftdoc_core",
});

/**
 * Helper to check rate limit for a request
 * @param identifier Unique string (IP address or User ID)
 * @param type 'core' or 'generate'
 */
export async function checkRateLimit(identifier: string, type: 'core' | 'generate' = 'core') {
    if (!process.env.UPSTASH_REDIS_REST_URL) {
        return { success: true, remaining: 99, reset: Date.now() };
    }

    const limiter = type === 'generate' ? generateRatelimit : coreApiRatelimit;
    return await limiter.limit(identifier);
}
