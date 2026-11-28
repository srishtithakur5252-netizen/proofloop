import path from 'node:path';
import { RequestHandler } from 'express';
import { AIClientAdapter } from '../ai/analyzeSubmission.js';
import { DBInstance } from '../database/db.js';
import {
  EXTENSION_TO_LANGUAGE,
  LANGUAGE_EXTENSIONS,
  createSubmissionSchema,
  paginationQuerySchema,
} from '../schemas/submissionSchemas.js';
import {
  countSubmissions,
  createSubmission,
  deleteSubmission,
  getSubmissionById,
  listSubmissions,
  runSubmissionAnalysis,
} from '../services/submissionService.js';
import { sanitizeSafeFilename } from '../utils/security.js';

export function createSubmissionsController(db: DBInstance, aiClient?: AIClientAdapter) {
  const list: RequestHandler = (req, res, next) => {
    try {
      const { limit, offset } = paginationQuerySchema.parse(req.query);
      const submissions = listSubmissions(db, undefined, limit, offset);
      const total = countSubmissions(db);
      res.json({ submissions, pagination: { limit, offset, total } });
    } catch (err) {
      next(err);
    }
  };

  const getById: RequestHandler = (req, res) => {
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
  };

  const create: RequestHandler = (req, res, next) => {
    try {
      const uploadedFile = req.file;
      let rawPayload: Record<string, unknown>;

      if (uploadedFile) {
        const safeOriginal = sanitizeSafeFilename(uploadedFile.originalname);
        const ext = path.extname(safeOriginal).toLowerCase();
        const inferredLanguage = EXTENSION_TO_LANGUAGE[ext];
        const rawCode = uploadedFile.buffer.toString('utf8');
        rawPayload = {
          projectName: req.body.projectName || path.basename(safeOriginal, ext),
          language: req.body.language || inferredLanguage,
          filename: safeOriginal,
          description: req.body.description || '',
          codeContent: rawCode,
        };
      } else {
        rawPayload = req.body as Record<string, unknown>;
      }

      const parsed = createSubmissionSchema.parse(rawPayload);
      const safeName = sanitizeSafeFilename(parsed.filename);
      const ext = path.extname(safeName).toLowerCase();
      const allowedExts = LANGUAGE_EXTENSIONS[parsed.language];

      if (!safeName || !ext || !allowedExts.includes(ext)) {
        res.status(400).json({
          error: {
            code: 'EXTENSION_MISMATCH',
            message: `Filename "${parsed.filename}" must use a valid ${parsed.language} extension (${allowedExts.join(', ')}).`,
          },
        });
        return;
      }

      const submission = createSubmission(db, { ...parsed, filename: safeName });
      res.status(201).json({ submission });
    } catch (err) {
      next(err);
    }
  };

  const analyze: RequestHandler = async (req, res, next) => {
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

      const bodyMode = (req.body as { mode?: string } | undefined)?.mode;
      const forceMode =
        bodyMode === 'demo' || req.query.mode === 'demo'
          ? 'demo'
          : bodyMode === 'live' || req.query.mode === 'live'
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
  };

  const remove: RequestHandler = (req, res) => {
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
  };

  return { list, getById, create, analyze, remove };
}
