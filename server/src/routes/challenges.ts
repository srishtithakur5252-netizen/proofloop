import { RequestHandler, Router } from 'express';
import { AIClientAdapter } from '../ai/analyzeSubmission.js';
import { createChallengesController } from '../controllers/challengesController.js';
import { DBInstance } from '../database/db.js';

export function createChallengesRouter(
  db: DBInstance,
  aiRateLimiter: RequestHandler,
  aiClient?: AIClientAdapter
) {
  const router = Router();
  const controller = createChallengesController(db, aiClient);

  router.get('/', controller.list);
  router.post('/generate', aiRateLimiter, controller.generate);
  router.patch('/:id/status', controller.updateStatus);
  router.post('/:id/submit', aiRateLimiter, controller.submitSolution);

  return router;
}
