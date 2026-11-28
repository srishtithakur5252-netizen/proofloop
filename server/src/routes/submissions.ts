import { RequestHandler, Router } from 'express';
import { AIClientAdapter } from '../ai/analyzeSubmission.js';
import { createSubmissionsController } from '../controllers/submissionsController.js';
import { DBInstance } from '../database/db.js';
import { codeFileUpload } from '../middleware/upload.js';

export function createSubmissionsRouter(
  db: DBInstance,
  aiRateLimiter: RequestHandler,
  aiClient?: AIClientAdapter
) {
  const router = Router();
  const controller = createSubmissionsController(db, aiClient);

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', codeFileUpload.single('file'), controller.create);
  router.post('/:id/analyze', aiRateLimiter, controller.analyze);
  router.delete('/:id', controller.remove);

  return router;
}
