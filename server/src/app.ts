import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { AIClientAdapter } from './ai/analyzeSubmission.js';
import { config, isGeminiConfigured } from './config.js';
import { DBInstance } from './database/db.js';
import { ensureSeededIfEmpty } from './database/seed.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createAiRateLimiter, createGlobalApiRateLimiter } from './middleware/rateLimiter.js';
import { createChallengesRouter } from './routes/challenges.js';
import { createDashboardRouter } from './routes/dashboard.js';
import { createDemoRouter } from './routes/demo.js';
import { createGapsRouter } from './routes/gaps.js';
import { createSkillsRouter } from './routes/skills.js';
import { createSubmissionsRouter } from './routes/submissions.js';

export interface CreateAppOptions {
  disableRateLimit?: boolean;
  aiClient?: AIClientAdapter;
}

export function createApp(db: DBInstance, options: CreateAppOptions = {}) {
  ensureSeededIfEmpty(db);

  const app = express();
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
        },
      },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  const allowedOrigins = config.clientOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: false,
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '160kb', strict: true }));

  const globalRateLimiter = createGlobalApiRateLimiter(options.disableRateLimit);
  const aiRateLimiter = createAiRateLimiter(options.disableRateLimit);

  app.use('/api', globalRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      status: 'ok',
      service: 'ProofLoop API',
      aiMode: isGeminiConfigured() ? 'live' : 'demo',
      geminiConfigured: isGeminiConfigured(),
    });
  });

  app.use('/api/dashboard', createDashboardRouter(db));
  app.use('/api/submissions', createSubmissionsRouter(db, aiRateLimiter, options.aiClient));
  app.use('/api/skills', createSkillsRouter(db));
  app.use('/api/gaps', createGapsRouter(db));
  app.use('/api/challenges', createChallengesRouter(db, aiRateLimiter, options.aiClient));
  app.use('/api/demo', createDemoRouter(db));

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Requested API endpoint was not found.',
      },
    });
  });

  app.use(errorHandler);
  return app;
}
