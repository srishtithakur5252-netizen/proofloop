import { z } from 'zod';

export const evidenceSnippetSchema = z.object({
  file: z.string().min(1),
  startLine: z.number().int().min(1),
  endLine: z.number().int().min(1),
  excerpt: z.string().min(1),
});

export const analyzedConceptSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  evidence: z.array(evidenceSnippetSchema).min(1),
});

export const skillEvidenceStatusSchema = z.enum([
  'demonstrated',
  'partially_demonstrated',
  'mentioned_only',
  'insufficient_evidence',
]);

export const confidenceLevelSchema = z.enum(['high', 'medium', 'low']);

export const skillEvidenceItemSchema = z.object({
  skill: z.string().min(1),
  status: skillEvidenceStatusSchema,
  confidence: confidenceLevelSchema,
  explanation: z.string().min(1),
  whySupports: z.string().min(1),
  evidenceReferences: z.array(z.number().int().min(0)),
});

export const potentialGapSchema = z.object({
  skill: z.string().min(1),
  reason: z.string().min(1),
  missingConcepts: z.array(z.string()).default([]),
  recommendedAction: z.string().min(1),
});

export const recommendationSchema = z.object({
  title: z.string().min(1),
  skill: z.string().min(1),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  summary: z.string().optional().default(''),
});

export const aiAnalysisResponseSchema = z.object({
  projectSummary: z.string().min(1),
  language: z.string().min(1),
  concepts: z.array(analyzedConceptSchema),
  skillEvidence: z.array(skillEvidenceItemSchema),
  evidenceQuality: z.object({
    overallAssessment: z.string().min(1),
    strengths: z.array(z.string()).default([]),
    limitations: z.array(z.string()).default([]),
    uncertaintyNote: z.string().default(
      'Evidence reflects only what appears in this submission and does not indicate overall mastery.'
    ),
  }),
  potentialGaps: z.array(potentialGapSchema).default([]),
  recommendations: z.array(recommendationSchema).default([]),
  suggestedImprovements: z.array(z.string()).default([]),
});

export type AIAnalysisResponse = z.infer<typeof aiAnalysisResponseSchema>;
export type SkillEvidenceStatus = z.infer<typeof skillEvidenceStatusSchema>;
export type ConfidenceLevel = z.infer<typeof confidenceLevelSchema>;
