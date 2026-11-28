import path from 'node:path';
import { RequestHandler } from 'express';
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
import { sanitizeSafeFilename } from '../utils/security.js';

export function createChallengesController(db: DBInstance, aiClient?: AIClientAdapter) {
  const list: RequestHandler = (_req, res) => {
    const challenges = listChallenges(db);
    res.json({ challenges });
  };

  const generate: RequestHandler = async (req, res, next) => {
    try {
      const parsed = generateChallengeSchema.parse(req.body ?? {});
      const challenge = await generateTargetedChallenge(db, parsed, { aiClient });
      res.status(201).json({ challenge });
    } catch (err) {
      next(err);
    }
  };

  const updateStatus: RequestHandler = (req, res, next) => {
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
  };

  const submitSolution: RequestHandler = async (req, res, next) => {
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
      const safeName = sanitizeSafeFilename(parsed.filename);
      const ext = path.extname(safeName).toLowerCase();
      const allowedExts = LANGUAGE_EXTENSIONS[parsed.language];
      if (!safeName || !ext || !allowedExts.includes(ext)) {
        res.status(400).json({
          error: {
            code: 'EXTENSION_MISMATCH',
            message: `Filename "${parsed.filename}" must end with ${allowedExts.join(', ')} for ${parsed.language}.`,
          },
        });
        return;
      }

      const result = await submitChallengeSolution(
        db,
        id,
        { ...parsed, filename: safeName },
        { aiClient }
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  return { list, generate, updateStatus, submitSolution };
}
