'use strict';
// Small, readable security middleware. You may use helmet and express-rate-limit instead,
// as long as the tests still pass and you can explain each header.

/**
 * Fixed-window rate limit per client IP.
 * options: { windowMs, max, now = Date.now }
 * Over the limit: 429 with a Retry-After header (seconds) and the error envelope, code RATE_LIMITED.
 */
function rateLimit({ windowMs, max, now = Date.now }) {
  const hits = new Map(); // ip -> { count, resetAt }
  return function limiter(req, res, next) {
    const t = now();
    if (hits.size > 1000) {
      for (const [key, val] of hits.entries()) {
        if (val.resetAt <= t) hits.delete(key);
      }
    }
    const ip = req.ip || 'unknown';
    let entry = hits.get(ip);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 1, resetAt: t + windowMs };
      hits.set(ip, entry);
    } else {
      entry.count += 1;
    }
    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - t) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        status: 'error',
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' },
      });
    }
    next();
  };
}

/** Security headers for every response. */
function securityHeaders() {
  return function headers(req, res, next) {
    res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Frame-Options', 'DENY');
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  };
}

module.exports = { rateLimit, securityHeaders };
