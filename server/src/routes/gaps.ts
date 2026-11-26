import { Router } from 'express';
import { DBInstance } from '../database/db.js';
import { detectEvidenceGaps } from '../services/gapService.js';

export function createGapsRouter(db: DBInstance) {
  const router = Router();

  router.get('/', (_req, res) => {
    const report = detectEvidenceGaps(db);
    res.json(report);
  });

  return router;
}
