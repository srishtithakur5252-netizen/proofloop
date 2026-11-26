import path from 'node:path';
import { Router } from 'express';
import { AIClientAdapter } from '../ai/analyzeSubmission.js';
import { DBInstance } from '../database/db.js';
import { codeFileUpload } from '../middleware/upload.js';
import {
  EXTENSION_TO_LANGUAGE,
  LANGUAGE_EXTENSIONS,
  createSubmissionSchema,
} from '../schemas/submissionSchemas.js';
import {
  createSubmission,
  deleteSubmission,
  getSubmissionById,
  listSubmissions,
  runSubmissionAnalysis,
} from '../services/submissionService.js';

export function createSubmissionsRouter(
  db: DBInstance,
  aiRateLimiter: any,
  aiClient?: AIClientAdapter
) {
  const router = Router();

  router.get('/', (_req, res) => {
    const submissions = listSubmissions(db);
    res.json({ submissions });
  });

  router.get('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid submission ID.' } });
      return;
    }
    const submission = getSubmissionById(db, id);
    if (!submission) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Submission not found.' } });
      return;
    }
    res.json({ submission });
  });

  router.post('/', codeFileUpload.single('file'), (req, res, next) => {
    try {
      const uploadedFile = req.file;
      let rawPayload: Record<string, unknown>;

      if (uploadedFile) {
        const ext = path.extname(uploadedFile.originalname).toLowerCase();
        const inferredLanguage = EXTENSION_TO_LANGUAGE[ext];
        const rawCode = uploadedFile.buffer.toString('utf8');
        rawPayload = {
          projectName: req.body.projectName || path.basename(uploadedFile.originalname, ext),
          language: req.body.language || inferredLanguage,
          filename: path.basename(uploadedFile.originalname),
          description: req.body.description || '',
          codeContent: rawCode,
        };
      } else {
        rawPayload = req.body;
      }

      const parsed = createSubmissionSchema.parse(rawPayload);

      // Verify filename extension matches selected language when extension is present
      const ext = path.extname(parsed.filename).toLowerCase();
      const allowedExts = LANGUAGE_EXTENSIONS[parsed.language];
      if (!ext || !allowedExts.includes(ext)) {
        res.status(400).json({
          error: {
            code: 'EXTENSION_MISMATCH',
            message: `Filename "${parsed.filename}" must use a valid ${parsed.language} extension (${allowedExts.join(', ')}).`,
          },
        });
        return;
      }

      const submission = createSubmission(db, parsed);
      res.status(201).json({ submission });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/analyze', aiRateLimiter, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid submission ID.' } });
        return;
      }
      const existing = getSubmissionById(db, id);
      if (!existing) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Submission not found.' } });
        return;
      }

      const forceMode =
        req.body?.mode === 'demo' || req.query.mode === 'demo'
          ? 'demo'
          : req.body?.mode === 'live' || req.query.mode === 'live'
            ? 'live'
            : undefined;

      const updated = await runSubmissionAnalysis(db, id, {
        forceMode,
        aiClient,
      });

      res.json({ submission: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid submission ID.' } });
      return;
    }
    const deleted = deleteSubmission(db, id);
    if (!deleted) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Submission not found.' } });
      return;
    }
    res.json({ deleted: true, id });
  });

  return router;
}
