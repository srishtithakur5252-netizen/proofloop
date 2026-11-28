import { z } from 'zod';

export const evidenceSnippetSchema = z.object({
  file: z.string().min(1).max(160),
  startLine: z.number().int().min(1).max(50000),
  endLine: z.number().int().min(1).max(50000),
  excerpt: z.string().min(1).max(4000),
});

export const analyzedConceptSchema = z.object({
  name: z.string().min(1).max(160),
  description: z.string().min(1).max(800),
  evidence: z.array(evidenceSnippetSchema).min(1).max(10),
});

export const skillEvidenceStatusSchema = z.enum([
  'demonstrated',
  'partially_demonstrated',
  'mentioned_only',
  'insufficient_evidence',
]);

export const confidenceLevelSchema = z.enum(['high', 'medium', 'low']);

export const skillEvidenceItemSchema = z.object({
  skill: z.string().min(1).max(160),
  status: skillEvidenceStatusSchema,
  confidence: confidenceLevelSchema,
  explanation: z.string().min(1).max(1000),
  whySupports: z.string().min(1).max(1000),
  evidenceReferences: z.array(z.number().int().min(0)).max(20),
});

export const potentialGapSchema = z.object({
  skill: z.string().min(1).max(160),
  reason: z.string().min(1).max(800),
  missingConcepts: z.array(z.string().max(160)).max(15).default([]),
  recommendedAction: z.string().min(1).max(800),
});

export const recommendationSchema = z.object({
  title: z.string().min(1).max(200),
  skill: z.string().min(1).max(160),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  summary: z.string().max(800).optional().default(''),
});

export const aiAnalysisResponseSchema = z.object({
  projectSummary: z.string().min(1).max(2000),
  language: z.string().min(1).max(60),
  concepts: z.array(analyzedConceptSchema).max(40),
  skillEvidence: z.array(skillEvidenceItemSchema).max(40),
  evidenceQuality: z.object({
    overallAssessment: z.string().min(1).max(1200),
    strengths: z.array(z.string().max(500)).max(15).default([]),
    limitations: z.array(z.string().max(500)).max(15).default([]),
    uncertaintyNote: z
      .string()
      .max(1000)
      .default(
        'Evidence reflects only what appears in this submission and does not indicate overall mastery.'
      ),
  }),
  potentialGaps: z.array(potentialGapSchema).max(25).default([]),
  recommendations: z.array(recommendationSchema).max(15).default([]),
  suggestedImprovements: z.array(z.string().max(600)).max(15).default([]),
});

export type AIAnalysisResponse = z.infer<typeof aiAnalysisResponseSchema>;
export type SkillEvidenceStatus = z.infer<typeof skillEvidenceStatusSchema>;
export type ConfidenceLevel = z.infer<typeof confidenceLevelSchema>;
