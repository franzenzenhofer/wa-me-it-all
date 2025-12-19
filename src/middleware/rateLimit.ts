import { createMiddleware } from 'hono/factory';
import { CONFIG } from '../config';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const parseRequests = new Map<string, RateLimitEntry>();
const aiRequests = new Map<string, RateLimitEntry>();

function getClientIP(c: { req: { header: (name: string) => string | undefined } }): string {
  return (
    c.req.header('CF-Connecting-IP') ??
    c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

function checkLimit(
  store: Map<string, RateLimitEntry>,
  key: string,
  limitPerMin: number
): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + 60000 });
    return { allowed: true, remaining: limitPerMin - 1, resetIn: 60 };
  }

  if (entry.count >= limitPerMin) {
    const resetIn = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, resetIn };
  }

  entry.count++;
  const resetIn = Math.ceil((entry.resetAt - now) / 1000);
  return { allowed: true, remaining: limitPerMin - entry.count, resetIn };
}

export const rateLimiter = () =>
  createMiddleware(async (c, next): Promise<Response | void> => {
    const path = new URL(c.req.url).pathname;
    const ip = getClientIP(c);

    const isAiEndpoint = path === '/api/ai-suggest';
    const store = isAiEndpoint ? aiRequests : parseRequests;
    const limit = isAiEndpoint
      ? CONFIG.RATE_LIMIT_AI_PER_MIN
      : CONFIG.RATE_LIMIT_PARSE_PER_MIN;

    const result = checkLimit(store, ip, limit);

    c.res.headers.set('X-RateLimit-Limit', limit.toString());
    c.res.headers.set('X-RateLimit-Remaining', result.remaining.toString());
    c.res.headers.set('X-RateLimit-Reset', result.resetIn.toString());

    if (!result.allowed) {
      return c.json(
        { error: 'Too many requests', retryAfter: result.resetIn },
        429
      );
    }

    await next();
  });
