import path from 'node:path';
import { Router } from 'express';
import { AIClientAdapter } from '../ai/analyzeSubmission.js';
import { DBInstance } from '../database/db.js';
import {
  generateChallengeSchema,
  submitChallengeSchema,
  updateChallengeStatusSchema,
} from '../schemas/challengeSchemas.js';
import { LANGUAGE_EXTENSIONS } from '../schemas/submissionSchemas.js';
import {
  generateTargetedChallenge,
  getChallengeById,
  listChallenges,
  setChallengeStatus,
  submitChallengeSolution,
} from '../services/challengeService.js';

export function createChallengesRouter(
  db: DBInstance,
  aiRateLimiter: any,
  aiClient?: AIClientAdapter
) {
  const router = Router();

  router.get('/', (_req, res) => {
    const challenges = listChallenges(db);
    res.json({ challenges });
  });

  router.post('/generate', aiRateLimiter, async (req, res, next) => {
    try {
      const parsed = generateChallengeSchema.parse(req.body ?? {});
      const challenge = await generateTargetedChallenge(db, parsed, { aiClient });
      res.status(201).json({ challenge });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/status', (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid challenge ID.' } });
        return;
      }
      const parsed = updateChallengeStatusSchema.parse(req.body);
      const updated = setChallengeStatus(db, id, parsed.status);
      if (!updated) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Challenge not found.' } });
        return;
      }
      res.json({ challenge: updated });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/submit', aiRateLimiter, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid challenge ID.' } });
        return;
      }
      const existing = getChallengeById(db, id);
      if (!existing) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Challenge not found.' } });
        return;
      }

      const parsed = submitChallengeSchema.parse(req.body);
      const ext = path.extname(parsed.filename).toLowerCase();
      const allowedExts = LANGUAGE_EXTENSIONS[parsed.language];
      if (!ext || !allowedExts.includes(ext)) {
        res.status(400).json({
          error: {
            code: 'EXTENSION_MISMATCH',
            message: `Filename "${parsed.filename}" must end with ${allowedExts.join(', ')} for ${parsed.language}.`,
          },
        });
        return;
      }

      const result = await submitChallengeSolution(db, id, parsed, { aiClient });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
