import rateLimit from 'express-rate-limit';
import { config } from '../config.js';

export function createAiRateLimiter(disabled = false) {
  if (disabled) {
    return (_req: any, _res: any, next: any) => next();
  }
  return rateLimit({
    windowMs: config.aiRateLimitWindowMs,
    max: config.aiRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many AI analysis requests. Please wait a moment before trying again.',
      },
    },
  });
}
