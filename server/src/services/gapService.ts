import { DBInstance } from '../database/db.js';
import { DEMO_STUDENT_ID } from '../database/seed.js';
import { resolveTaxonomySkill } from '../database/taxonomy.js';
import { AIAnalysisResponse } from '../schemas/aiSchemas.js';
import { getSkillsCatalogAndGraph, listDeclaredSkills } from './skillService.js';

export interface EvidenceGapDTO {
  id: number;
  skillId: number;
  skillSlug: string;
  skillName: string;
  category: string;
  isDeclared: boolean;
  declaredLevel: string | null;
  gapType: 'declared_no_evidence' | 'partial_evidence' | 'recommended_breadth';
  severity: 'high' | 'medium' | 'low';
  existingEvidence: string;
  missingEvidence: string;
  explanation: string;
  recommendedAction: string;
  supportingSubmissionCount: number;
}

export function detectEvidenceGaps(
  db: DBInstance,
  studentId = DEMO_STUDENT_ID
): {
  declaredSkills: ReturnType<typeof listDeclaredSkills>;
  verifiedSkillCount: number;
  partialSkillCount: number;
  gaps: EvidenceGapDTO[];
} {
  const { skills } = getSkillsCatalogAndGraph(db, studentId);
  const declaredSkills = listDeclaredSkills(db, studentId) as Array<{
    id: number;
    skillId: number;
    skillSlug: string;
    skillName: string;
    category: string;
    declaredLevel: string;
    notes: string;
  }>;

  const submissionRows = db
    .prepare(
      `SELECT id, project_name AS projectName, analysis_json AS analysisJson
       FROM submissions
       WHERE student_id = ? AND analysis_status = 'completed' AND analysis_json IS NOT NULL
       ORDER BY created_at DESC`
    )
    .all(studentId) as Array<{ id: number; projectName: string; analysisJson: string }>;

  const potentialGapHints = new Map<
    number,
    { reason: string; missingConcepts: string[]; recommendedAction: string; projectName: string }
  >();

  for (const sub of submissionRows) {
    try {
      const parsed = JSON.parse(sub.analysisJson) as AIAnalysisResponse;
      for (const pg of parsed.potentialGaps ?? []) {
        const matched = resolveTaxonomySkill(pg.skill, parsed.language);
        if (matched) {
          const sk = skills.find((s) => s.slug === matched.slug);
          if (sk && !potentialGapHints.has(sk.id)) {
            potentialGapHints.set(sk.id, {
              reason: pg.reason,
              missingConcepts: pg.missingConcepts ?? [],
              recommendedAction: pg.recommendedAction,
              projectName: sub.projectName,
            });
          }
        }
      }
    } catch {
      // Ignore invalid legacy JSON safely
    }
  }

  const gaps: EvidenceGapDTO[] = [];
  const addedSkillIds = new Set<number>();

  // 1. Check declared skills first
  for (const decl of declaredSkills) {
    const sk = skills.find((s) => s.id === decl.skillId);
    if (!sk) continue;

    if (sk.visualStatus === 'not_demonstrated') {
      const hint = potentialGapHints.get(sk.id);
      gaps.push({
        id: sk.id,
        skillId: sk.id,
        skillSlug: sk.slug,
        skillName: sk.name,
        category: sk.category,
        isDeclared: true,
        declaredLevel: decl.declaredLevel,
        gapType: 'declared_no_evidence',
        severity: 'high',
        existingEvidence: 'No verified submission evidence recorded yet.',
        missingEvidence:
          hint?.missingConcepts.join(', ') ||
          `Direct implementation showing ${sk.description.toLowerCase()}`,
        explanation:
          hint?.reason ||
          `You declared ${sk.name} (${decl.declaredLevel}), but none of your analyzed submissions currently demonstrate it.`,
        recommendedAction:
          hint?.recommendedAction ||
          `Submit a focused project or complete a ProofLoop challenge targeting ${sk.name}.`,
        supportingSubmissionCount: sk.supportingSubmissionsCount,
      });
      addedSkillIds.add(sk.id);
    } else if (sk.visualStatus === 'partial_evidence') {
      const projNames = sk.supportingProjects.map((p) => p.name).join(', ');
      const latestExcerpt = sk.evidenceExcerpts[0];
      gaps.push({
        id: sk.id,
        skillId: sk.id,
        skillSlug: sk.slug,
        skillName: sk.name,
        category: sk.category,
        isDeclared: true,
        declaredLevel: decl.declaredLevel,
        gapType: 'partial_evidence',
        severity: 'medium',
        existingEvidence: latestExcerpt
          ? `${projNames}: ${latestExcerpt.explanation}`
          : `Partial evidence found in ${projNames}.`,
        missingEvidence:
          'Encapsulation, multi-class object interactions, or broader concept depth across submissions.',
        explanation: `Your submission provides initial evidence for ${sk.name}, but does not yet demonstrate enough depth to fully substantiate a declared proficiency claim.`,
        recommendedAction: `Build a small project extending ${sk.name} with clear separation of responsibilities and verification tests.`,
        supportingSubmissionCount: sk.supportingSubmissionsCount,
      });
      addedSkillIds.add(sk.id);
    }
  }

  // 2. Partial evidence skills even if not declared
  for (const sk of skills) {
    if (addedSkillIds.has(sk.id)) continue;
    if (sk.visualStatus === 'partial_evidence') {
      const projNames = sk.supportingProjects.map((p) => p.name).join(', ');
      gaps.push({
        id: sk.id,
        skillId: sk.id,
        skillSlug: sk.slug,
        skillName: sk.name,
        category: sk.category,
        isDeclared: false,
        declaredLevel: null,
        gapType: 'partial_evidence',
        severity: 'medium',
        existingEvidence: `Initial excerpt captured in ${projNames}.`,
        missingEvidence: 'Additional edge-case handling or deeper structural usage.',
        explanation: `${sk.name} appeared partially in submitted work, but requires stronger direct evidence.`,
        recommendedAction: `Complete a targeted challenge to convert partial ${sk.name} evidence into verified proof.`,
        supportingSubmissionCount: sk.supportingSubmissionsCount,
      });
      addedSkillIds.add(sk.id);
    }
  }

  // 3. AI-identified potential gaps from recent submissions
  for (const [skillId, hint] of potentialGapHints.entries()) {
    if (addedSkillIds.has(skillId)) continue;
    const sk = skills.find((s) => s.id === skillId);
    if (!sk || sk.visualStatus === 'evidence_available') continue;

    gaps.push({
      id: sk.id,
      skillId: sk.id,
      skillSlug: sk.slug,
      skillName: sk.name,
      category: sk.category,
      isDeclared: sk.isDeclared,
      declaredLevel: sk.declaredLevel,
      gapType: 'recommended_breadth',
      severity: 'low',
      existingEvidence: `Not yet present in ${hint.projectName} or other analyzed files.`,
      missingEvidence: hint.missingConcepts.join(', ') || sk.description,
      explanation: hint.reason,
      recommendedAction: hint.recommendedAction,
      supportingSubmissionCount: 0,
    });
    addedSkillIds.add(sk.id);
  }

  const verifiedSkillCount = skills.filter((s) => s.visualStatus === 'evidence_available').length;
  const partialSkillCount = skills.filter((s) => s.visualStatus === 'partial_evidence').length;

  return {
    declaredSkills,
    verifiedSkillCount,
    partialSkillCount,
    gaps,
  };
}
