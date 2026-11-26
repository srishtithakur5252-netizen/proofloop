import path from 'node:path';
import multer from 'multer';
import { config } from '../config.js';
import { EXTENSION_TO_LANGUAGE } from '../schemas/submissionSchemas.js';

const storage = multer.memoryStorage();

export const codeFileUpload = multer({
  storage,
  limits: {
    fileSize: config.maxUploadBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!EXTENSION_TO_LANGUAGE[ext]) {
      cb(
        new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname)
      );
      return;
    }
    cb(null, true);
  },
});
