import { z } from 'zod';

export const declareSkillSchema = z.strictObject({
  skillSlug: z.string().trim().min(1, 'Skill identifier is required.').max(120),
  declaredLevel: z.enum(['beginner', 'intermediate', 'familiar']).default('familiar'),
  notes: z.string().trim().max(300).optional().default(''),
});

export type DeclareSkillInput = z.infer<typeof declareSkillSchema>;
