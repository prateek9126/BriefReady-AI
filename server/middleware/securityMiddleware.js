import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

export const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});

export const authLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait a few minutes.' },
});

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        error: firstIssue?.message || 'Validation failed.',
        details: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    req.validated = parsed.data;
    return next();
  };
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const message =
    status >= 500 && env.nodeEnv === 'production'
      ? 'Internal server error.'
      : err.message || 'Internal server error.';
  if (status >= 500) {
    console.error('[BriefReady API Error]', err);
  }
  res.status(status).json({ error: message });
}
