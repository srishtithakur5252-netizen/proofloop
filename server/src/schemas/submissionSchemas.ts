import { z } from 'zod';

export const SUPPORTED_LANGUAGES = [
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'HTML',
  'CSS',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_EXTENSIONS: Record<SupportedLanguage, string[]> = {
  Java: ['.java'],
  Python: ['.py'],
  JavaScript: ['.js'],
  TypeScript: ['.ts'],
  HTML: ['.html', '.htm'],
  CSS: ['.css'],
};

export const EXTENSION_TO_LANGUAGE: Record<string, SupportedLanguage> = {
  '.java': 'Java',
  '.py': 'Python',
  '.js': 'JavaScript',
  '.ts': 'TypeScript',
  '.html': 'HTML',
  '.htm': 'HTML',
  '.css': 'CSS',
};

export const MAX_CODE_BYTES = 102400; // 100 KB

export const createSubmissionSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters.')
    .max(120, 'Project name must be 120 characters or fewer.'),
  language: z.enum(SUPPORTED_LANGUAGES, {
    errorMap: () => ({ message: 'Unsupported programming language selected.' }),
  }),
  filename: z
    .string()
    .trim()
    .min(1, 'Filename is required.')
    .max(120, 'Filename must be 120 characters or fewer.')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Filename contains invalid characters.'),
  description: z
    .string()
    .trim()
    .max(600, 'Description must be 600 characters or fewer.')
    .optional()
    .default(''),
  codeContent: z
    .string()
    .min(10, 'Submitted code must contain at least 10 characters.')
    .refine((val) => Buffer.byteLength(val, 'utf8') <= MAX_CODE_BYTES, {
      message: `Code size exceeds the ${MAX_CODE_BYTES / 1024} KB limit.`,
    })
    .refine((val) => !val.includes('\u0000'), {
      message: 'Binary or null-byte content is not permitted.',
    }),
});

export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;
