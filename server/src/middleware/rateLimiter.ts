import { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';

const passthroughLimiter: RequestHandler = (_req, _res, next) => {
  next();
};

export function createGlobalApiRateLimiter(disabled = false): RequestHandler {
  if (disabled) {
    return passthroughLimiter;
  }
  return rateLimit({
    windowMs: 60_000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'API_RATE_LIMIT_EXCEEDED',
        message: 'Too many API requests from this client. Please wait briefly before retrying.',
      },
    },
  });
}

export function createAiRateLimiter(disabled = false): RequestHandler {
  if (disabled) {
    return passthroughLimiter;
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
