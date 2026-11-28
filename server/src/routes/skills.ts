import { Router } from 'express';
import { createSkillsController } from '../controllers/skillsController.js';
import { DBInstance } from '../database/db.js';

export function createSkillsRouter(db: DBInstance) {
  const router = Router();
  const controller = createSkillsController(db);

  router.get('/', controller.listCatalogAndGraph);
  router.get('/declared/list', controller.listDeclared);
  router.post('/declared', controller.declareSkill);
  router.delete('/declared/:skillId', controller.removeDeclared);
  router.get('/:id', controller.getDetail);

  return router;
}
