import { Router } from 'express';
import { DBInstance } from '../database/db.js';
import { seedDemoData } from '../database/seed.js';
import { getDashboardOverview } from '../services/dashboardService.js';

export function createDemoRouter(db: DBInstance) {
  const router = Router();

  router.post('/reset', (_req, res) => {
    seedDemoData(db);
    const dashboard = getDashboardOverview(db);
    res.json({
      reset: true,
      message: 'Fictional demo profile and sample submissions have been restored.',
      dashboard,
    });
  });

  return router;
}
