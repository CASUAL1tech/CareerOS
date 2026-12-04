import type { NextFunction, Request, Response } from 'express';

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

export interface ApiErrorPayload {
  status: number;
  code: string;
  error: string;
}

export interface VerifiedSessionUser {
  uid: string;
  email?: string;
}

export type TokenVerifier = (token: string) => Promise<VerifiedSessionUser | null> | VerifiedSessionUser | null;

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Strips script blocks, HTML tags, and control characters from untrusted text while capping length.
 */
export function sanitizeTextInput(input: unknown, maxLength = 4000): string {
  if (typeof input !== 'string') return '';
  const withoutScripts = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ');
  const withoutTags = withoutScripts.replace(/<\/?[a-z][^>]*>/gi, '');
  const withoutControls = withoutTags.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return withoutControls.trim().slice(0, maxLength);
}

/**
 * Recursively sanitizes string values inside plain objects and arrays while stripping
 * prototype-pollution keys (__proto__, constructor, prototype).
 */
export function sanitizePayloadStrings<T>(value: T, maxDepth = 6): T {
  if (maxDepth <= 0 || value === null || value === undefined) return value;
  if (typeof value === 'string') {
    return sanitizeTextInput(value, 4000) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 60).map((item) => sanitizePayloadStrings(item, maxDepth - 1)) as unknown as T;
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (BLOCKED_KEYS.has(key)) continue;
      clean[key] = sanitizePayloadStrings(val, maxDepth - 1);
    }
    return clean as T;
  }
  return value;
}

/**
 * Verifies that an optional user-provided URL uses an explicit http: or https: scheme.
 */
export function isSafeHttpUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Applies defensive HTTP security headers compatible with iframe previews and Google OAuth popups.
 */
export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
}

/**
 * Creates an in-memory per-client sliding-window rate limiter for API endpoints.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const buckets = new Map<string, number[]>();
  const windowMs = Math.max(1000, options.windowMs);
  const maxRequests = Math.max(1, options.maxRequests);

  return function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
    const forwarded = req.headers['x-forwarded-for'];
    const rawIp = Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
      ? forwarded.split(',')[0]
      : req.ip || req.socket.remoteAddress || 'unknown';
    const key = rawIp.trim() || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;

    const existing = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);
    if (existing.length >= maxRequests) {
      const oldest = existing[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
        code: 'RATE_LIMITED',
        retryAfterSeconds,
      });
      return;
    }

    existing.push(now);
    buckets.set(key, existing);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - existing.length)));
    next();
  };
}

/**
 * Extracts a structurally valid Bearer token from an Authorization header.
 */
export function extractBearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader || typeof authorizationHeader !== 'string') return null;
  const match = authorizationHeader.match(/^Bearer\s+([A-Za-z0-9._~+/-]+=*)$/);
  if (!match) return null;
  const token = match[1];
  return token.length >= 16 && token.length <= 4096 ? token : null;
}

/**
 * Express middleware that guards authenticated endpoints using a pluggable token verifier.
 */
export function createAuthGuardMiddleware(verifyToken: TokenVerifier) {
  return async function authGuardMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({
        error: 'Authentication required. Provide a valid Bearer token.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    try {
      const user = await verifyToken(token);
      if (!user || !user.uid) {
        res.status(401).json({
          error: 'Invalid or expired session token.',
          code: 'INVALID_TOKEN',
        });
        return;
      }
      res.locals.sessionUser = user;
      next();
    } catch {
      res.status(401).json({
        error: 'Session verification failed.',
        code: 'AUTH_VERIFICATION_FAILED',
      });
    }
  };
}

/**
 * Catches Express JSON body-parser syntax and payload-size errors and returns clean JSON without stack traces.
 */
export function malformedJsonErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  const errWithStatus = err as { status?: number; type?: string } | null;
  if (errWithStatus?.status === 413 || errWithStatus?.type === 'entity.too.large') {
    res.status(413).json({
      error: 'Request payload exceeds the 1MB limit.',
      code: 'PAYLOAD_TOO_LARGE',
    });
    return;
  }
  if (
    err instanceof SyntaxError &&
    typeof errWithStatus?.status === 'number' &&
    errWithStatus.status === 400
  ) {
    res.status(400).json({
      error: 'Malformed JSON request body.',
      code: 'INVALID_JSON',
    });
    return;
  }
  next(err);
}

/**
 * Formats server and upstream AI errors into safe, user-facing JSON responses without leaking
 * stack traces, internal file paths, or secret values.
 */
export function formatSafeApiError(err: unknown): ApiErrorPayload {
  const message = err instanceof Error ? err.message : String(err);
  if (
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED') ||
    message.includes('GEMINI_API_KEY')
  ) {
    return {
      status: 503,
      code: 'AI_SERVICE_UNAVAILABLE',
      error: 'Gemini AI service is not configured. Please verify your server API key.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      code: 'AI_RATE_LIMITED',
      error: 'Gemini rate limit reached. Please wait a moment and try again.',
    };
  }
  if (
    message.includes('DEADLINE_EXCEEDED') ||
    message.includes('UNAVAILABLE') ||
    message.includes('503')
  ) {
    return {
      status: 503,
      code: 'AI_UPSTREAM_UNAVAILABLE',
      error: 'Gemini AI service is temporarily unavailable. Please retry in a moment.',
    };
  }
  if (
    message.includes('Invalid JSON returned while generating') ||
    message.includes('Gemini returned an empty response')
  ) {
    return {
      status: 502,
      code: 'AI_INVALID_RESPONSE',
      error: 'The AI service returned an unreadable response. Please try again.',
    };
  }
  return {
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    error: 'An unexpected error occurred while processing your request.',
  };
}

/**
 * Final Express error-handling middleware ensuring all /api errors return safe JSON instead of HTML stack traces.
 */
export function apiFallbackErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (req.path.startsWith('/api')) {
    const formatted = formatSafeApiError(err);
    res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    return;
  }
  next(err);
}
