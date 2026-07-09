interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimits = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60 * 1000; // 1 minute

export function rateLimit(
  identifier: string,
  maxRequests: number = 5
): { success: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const entry = rateLimits.get(identifier);

  if (!entry || now > entry.resetTime) {
    rateLimits.set(identifier, { count: 1, resetTime: now + WINDOW_MS });
    return { success: true, remaining: maxRequests - 1, resetIn: WINDOW_MS };
  }

  entry.count++;

  if (entry.count > maxRequests) {
    return { success: false, remaining: 0, resetIn: entry.resetTime - now };
  }

  if (rateLimits.size > 10000) {
    for (const [key, val] of rateLimits) {
      if (now > val.resetTime) rateLimits.delete(key);
    }
  }

  return { success: true, remaining: maxRequests - entry.count, resetIn: entry.resetTime - now };
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  const realIP = request.headers.get("x-real-ip");
  if (realIP) return realIP.trim();
  return "unknown";
}
