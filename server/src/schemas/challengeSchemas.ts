import { z } from 'zod';
import { MAX_CODE_BYTES, SUPPORTED_LANGUAGES } from './submissionSchemas.js';

export const generateChallengeSchema = z.object({
  skillSlug: z.string().trim().min(1).optional(),
  gapId: z.number().int().positive().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});

export const updateChallengeStatusSchema = z.object({
  status: z.enum(['not_started', 'in_progress']),
});

export const submitChallengeSchema = z.object({
  language: z.enum(SUPPORTED_LANGUAGES),
  filename: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Filename contains invalid characters.'),
  codeContent: z
    .string()
    .min(10, 'Challenge solution must contain at least 10 characters.')
    .refine((val) => Buffer.byteLength(val, 'utf8') <= MAX_CODE_BYTES, {
      message: `Code size exceeds the ${MAX_CODE_BYTES / 1024} KB limit.`,
    })
    .refine((val) => !val.includes('\u0000'), {
      message: 'Binary or null-byte content is not permitted.',
    }),
});

export const aiGeneratedChallengeSchema = z.object({
  title: z.string().min(3),
  skillTested: z.string().min(2),
  problemStatement: z.string().min(10),
  requirements: z.array(z.string().min(3)).min(2),
  expectedLearningOutcome: z.string().min(5),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  acceptanceCriteria: z.array(z.string().min(3)).min(2),
  hints: z.array(z.string().min(3)).default([]),
  starterLanguage: z.enum(SUPPORTED_LANGUAGES),
});

export const challengeEvaluationSchema = z.object({
  passed: z.boolean(),
  summaryFeedback: z.string().min(5),
  criteriaResults: z.array(
    z.object({
      criterion: z.string(),
      met: z.boolean(),
      observation: z.string(),
    })
  ),
  demonstratedEvidence: z
    .array(
      z.object({
        skill: z.string(),
        conceptName: z.string(),
        status: z.enum(['demonstrated', 'partially_demonstrated']),
        confidence: z.enum(['high', 'medium', 'low']),
        explanation: z.string(),
        whySupports: z.string(),
        startLine: z.number().int().min(1),
        endLine: z.number().int().min(1),
        excerpt: z.string().min(1),
      })
    )
    .default([]),
});

export type GenerateChallengeInput = z.infer<typeof generateChallengeSchema>;
export type SubmitChallengeInput = z.infer<typeof submitChallengeSchema>;
export type AIGeneratedChallenge = z.infer<typeof aiGeneratedChallengeSchema>;
export type ChallengeEvaluation = z.infer<typeof challengeEvaluationSchema>;
