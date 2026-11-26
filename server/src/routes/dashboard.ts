import { Router } from 'express';
import { DBInstance } from '../database/db.js';
import { getDashboardOverview } from '../services/dashboardService.js';

export function createDashboardRouter(db: DBInstance) {
  const router = Router();

  router.get('/', (_req, res) => {
    const overview = getDashboardOverview(db);
    res.json(overview);
  });

  return router;
}
