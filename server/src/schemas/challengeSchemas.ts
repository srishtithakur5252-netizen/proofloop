import { z } from 'zod';
import { MAX_CODE_BYTES, SUPPORTED_LANGUAGES } from './submissionSchemas.js';

export const generateChallengeSchema = z.strictObject({
  skillSlug: z.string().trim().min(1).max(120).optional(),
  gapId: z.number().int().positive().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});

export const updateChallengeStatusSchema = z.strictObject({
  status: z.enum(['not_started', 'in_progress']),
});

export const submitChallengeSchema = z.strictObject({
  language: z.enum(SUPPORTED_LANGUAGES, {
    message: 'Unsupported programming language selected.',
  }),
  filename: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/, 'Filename contains invalid characters.'),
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
  title: z.string().min(3).max(200),
  skillTested: z.string().min(2).max(160),
  problemStatement: z.string().min(10).max(2000),
  requirements: z.array(z.string().min(3).max(500)).min(2).max(12),
  expectedLearningOutcome: z.string().min(5).max(800),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  acceptanceCriteria: z.array(z.string().min(3).max(500)).min(2).max(12),
  hints: z.array(z.string().min(3).max(500)).max(10).default([]),
  starterLanguage: z.enum(SUPPORTED_LANGUAGES),
});

export const challengeEvaluationSchema = z.object({
  passed: z.boolean(),
  summaryFeedback: z.string().min(5).max(1500),
  criteriaResults: z
    .array(
      z.object({
        criterion: z.string().max(500),
        met: z.boolean(),
        observation: z.string().max(600),
      })
    )
    .max(15),
  demonstratedEvidence: z
    .array(
      z.object({
        skill: z.string().max(160),
        conceptName: z.string().max(160),
        status: z.enum(['demonstrated', 'partially_demonstrated']),
        confidence: z.enum(['high', 'medium', 'low']),
        explanation: z.string().max(1000),
        whySupports: z.string().max(1000),
        startLine: z.number().int().min(1).max(50000),
        endLine: z.number().int().min(1).max(50000),
        excerpt: z.string().min(1).max(4000),
      })
    )
    .max(20)
    .default([]),
});

export type GenerateChallengeInput = z.infer<typeof generateChallengeSchema>;
export type SubmitChallengeInput = z.infer<typeof submitChallengeSchema>;
export type AIGeneratedChallenge = z.infer<typeof aiGeneratedChallengeSchema>;
export type ChallengeEvaluation = z.infer<typeof challengeEvaluationSchema>;
