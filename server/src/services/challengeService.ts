import {
  AIClientAdapter,
  evaluateChallengeWithAI,
  generateChallengeWithAI,
} from '../ai/analyzeSubmission.js';
import { DBInstance, runInTransaction } from '../database/db.js';
import { DEMO_STUDENT_ID } from '../database/seed.js';
import { resolveTaxonomySkill } from '../database/taxonomy.js';
import {
  GenerateChallengeInput,
  SubmitChallengeInput,
} from '../schemas/challengeSchemas.js';
import { detectEvidenceGaps } from './gapService.js';

export interface CriterionEvaluationItem {
  criterion: string;
  met: boolean;
  observation: string;
}

export interface LatestChallengeSubmissionDTO {
  id: number;
  language: string;
  filename: string;
  passed: boolean;
  feedback: string;
  criteriaResults: CriterionEvaluationItem[];
  analysisMode: string;
  createdAt: string;
}

export interface ChallengeDTO {
  id: number;
  studentId: number;
  skillId: number;
  skillSlug: string;
  skillName: string;
  title: string;
  skillTested: string;
  problemStatement: string;
  requirements: string[];
  expectedLearningOutcome: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  acceptanceCriteria: string[];
  hints: string[];
  status: 'not_started' | 'in_progress' | 'completed';
  starterLanguage: string;
  generatedMode: 'live' | 'demo';
  isDemoSample: boolean;
  createdAt: string;
  latestSubmission: LatestChallengeSubmissionDTO | null;
}

interface ChallengeRow {
  id: number;
  student_id: number;
  skill_id: number;
  skill_slug: string;
  skill_name: string;
  title: string;
  skill_tested: string;
  problem_statement: string;
  requirements_json: string;
  expected_learning_outcome: string;
  difficulty: ChallengeDTO['difficulty'];
  acceptance_criteria_json: string;
  hints_json: string;
  status: ChallengeDTO['status'];
  starter_language: string;
  generated_mode: ChallengeDTO['generatedMode'];
  is_demo_sample: number;
  created_at: string;
}

interface LatestChallengeSubRow {
  id: number;
  challengeId: number;
  language: string;
  filename: string;
  passed: number;
  feedback: string;
  criteriaResultsJson: string;
  analysisMode: string;
  createdAt: string;
}

function fetchLatestChallengeSubmissionsBatch(
  db: DBInstance,
  challengeIds: number[]
): Map<number, LatestChallengeSubmissionDTO> {
  const result = new Map<number, LatestChallengeSubmissionDTO>();
  if (challengeIds.length === 0) return result;

  const placeholders = challengeIds.map(() => '?').join(', ');
  const rows = db
    .prepare(
      `SELECT
         cs.id,
         cs.challenge_id AS challengeId,
         cs.language,
         cs.filename,
         cs.passed,
         cs.feedback,
         cs.criteria_results_json AS criteriaResultsJson,
         cs.analysis_mode AS analysisMode,
         cs.created_at AS createdAt
       FROM challenge_submissions cs
       INNER JOIN (
         SELECT challenge_id, MAX(id) AS maxId
         FROM challenge_submissions
         WHERE challenge_id IN (${placeholders})
         GROUP BY challenge_id
       ) latest ON cs.id = latest.maxId`
    )
    .all(...challengeIds) as LatestChallengeSubRow[];

  for (const row of rows) {
    result.set(row.challengeId, {
      id: row.id,
      language: row.language,
      filename: row.filename,
      passed: Boolean(row.passed),
      feedback: row.feedback,
      criteriaResults: JSON.parse(row.criteriaResultsJson) as CriterionEvaluationItem[],
      analysisMode: row.analysisMode,
      createdAt: row.createdAt,
    });
  }
  return result;
}

function hydrateChallengeRow(
  row: ChallengeRow,
  latestSubmission: LatestChallengeSubmissionDTO | null
): ChallengeDTO {
  return {
    id: row.id,
    studentId: row.student_id,
    skillId: row.skill_id,
    skillSlug: row.skill_slug,
    skillName: row.skill_name,
    title: row.title,
    skillTested: row.skill_tested,
    problemStatement: row.problem_statement,
    requirements: JSON.parse(row.requirements_json) as string[],
    expectedLearningOutcome: row.expected_learning_outcome,
    difficulty: row.difficulty,
    acceptanceCriteria: JSON.parse(row.acceptance_criteria_json) as string[],
    hints: JSON.parse(row.hints_json) as string[],
    status: row.status,
    starterLanguage: row.starter_language,
    generatedMode: row.generated_mode,
    isDemoSample: Boolean(row.is_demo_sample),
    createdAt: row.created_at,
    latestSubmission,
  };
}

export function listChallenges(db: DBInstance, studentId = DEMO_STUDENT_ID): ChallengeDTO[] {
  const rows = db
    .prepare(
      `SELECT c.*, sk.slug AS skill_slug, sk.name AS skill_name
       FROM challenges c
       JOIN skills sk ON sk.id = c.skill_id
       WHERE c.student_id = ?
       ORDER BY CASE c.status WHEN 'in_progress' THEN 0 WHEN 'not_started' THEN 1 ELSE 2 END, c.id DESC`
    )
    .all(studentId) as ChallengeRow[];

  const latestMap = fetchLatestChallengeSubmissionsBatch(
    db,
    rows.map((r) => r.id)
  );
  return rows.map((r) => hydrateChallengeRow(r, latestMap.get(r.id) ?? null));
}

export function getChallengeById(
  db: DBInstance,
  challengeId: number,
  studentId = DEMO_STUDENT_ID
): ChallengeDTO | null {
  const row = db
    .prepare(
      `SELECT c.*, sk.slug AS skill_slug, sk.name AS skill_name
       FROM challenges c
       JOIN skills sk ON sk.id = c.skill_id
       WHERE c.id = ? AND c.student_id = ?`
    )
    .get(challengeId, studentId) as ChallengeRow | undefined;

  if (!row) return null;
  const latestMap = fetchLatestChallengeSubmissionsBatch(db, [row.id]);
  return hydrateChallengeRow(row, latestMap.get(row.id) ?? null);
}

export function setChallengeStatus(
  db: DBInstance,
  challengeId: number,
  status: 'not_started' | 'in_progress',
  studentId = DEMO_STUDENT_ID
): ChallengeDTO | null {
  const existing = getChallengeById(db, challengeId, studentId);
  if (!existing) return null;
  if (existing.status === 'completed') return existing;

  db.prepare(`UPDATE challenges SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(
    status,
    challengeId
  );
  return getChallengeById(db, challengeId, studentId);
}

export async function generateTargetedChallenge(
  db: DBInstance,
  input: GenerateChallengeInput,
  options?: { studentId?: number; aiClient?: AIClientAdapter }
): Promise<ChallengeDTO> {
  const studentId = options?.studentId ?? DEMO_STUDENT_ID;
  const gapReport = detectEvidenceGaps(db, studentId);

  let targetSkill: { id: number; slug: string; name: string } | undefined;
  let existingSummary = 'Limited or partial prior submission evidence.';
  let missingSummary = 'Core implementation patterns for this skill.';

  if (input.gapId) {
    const gap = gapReport.gaps.find((g) => g.id === input.gapId || g.skillId === input.gapId);
    if (gap) {
      targetSkill = { id: gap.skillId, slug: gap.skillSlug, name: gap.skillName };
      existingSummary = gap.existingEvidence;
      missingSummary = gap.missingEvidence;
    }
  }

  if (!targetSkill && input.skillSlug) {
    const row = db
      .prepare(`SELECT id, slug, name FROM skills WHERE slug = ?`)
      .get(input.skillSlug) as { id: number; slug: string; name: string } | undefined;
    if (row) {
      targetSkill = row;
      const matchingGap = gapReport.gaps.find((g) => g.skillId === row.id);
      if (matchingGap) {
        existingSummary = matchingGap.existingEvidence;
        missingSummary = matchingGap.missingEvidence;
      }
    }
  }

  if (!targetSkill) {
    const topGap = gapReport.gaps[0];
    if (topGap) {
      targetSkill = { id: topGap.skillId, slug: topGap.skillSlug, name: topGap.skillName };
      existingSummary = topGap.existingEvidence;
      missingSummary = topGap.missingEvidence;
    } else {
      const fallback = db
        .prepare(`SELECT id, slug, name FROM skills ORDER BY display_order ASC LIMIT 1`)
        .get() as { id: number; slug: string; name: string };
      targetSkill = fallback;
    }
  }

  const { mode, challenge } = await generateChallengeWithAI({
    skillName: targetSkill.name,
    skillSlug: targetSkill.slug,
    existingEvidenceSummary: existingSummary,
    missingEvidenceSummary: missingSummary,
    difficulty: input.difficulty,
    aiClient: options?.aiClient,
  });

  const res = db
    .prepare(
      `INSERT INTO challenges (
        student_id, skill_id, title, skill_tested, problem_statement,
        requirements_json, expected_learning_outcome, difficulty,
        acceptance_criteria_json, hints_json, status, starter_language, generated_mode, is_demo_sample
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_started', ?, ?, 0)`
    )
    .run(
      studentId,
      targetSkill.id,
      challenge.title,
      challenge.skillTested,
      challenge.problemStatement,
      JSON.stringify(challenge.requirements),
      challenge.expectedLearningOutcome,
      challenge.difficulty,
      JSON.stringify(challenge.acceptanceCriteria),
      JSON.stringify(challenge.hints),
      challenge.starterLanguage,
      mode
    );

  return getChallengeById(db, Number(res.lastInsertRowid), studentId)!;
}

export async function submitChallengeSolution(
  db: DBInstance,
  challengeId: number,
  input: SubmitChallengeInput,
  options?: { studentId?: number; aiClient?: AIClientAdapter }
): Promise<{ challenge: ChallengeDTO; passed: boolean; newEvidenceCount: number }> {
  const studentId = options?.studentId ?? DEMO_STUDENT_ID;
  const challenge = getChallengeById(db, challengeId, studentId);
  if (!challenge) {
    throw new Error('Challenge not found.');
  }

  const { mode, evaluation } = await evaluateChallengeWithAI({
    challengeTitle: challenge.title,
    skillTested: challenge.skillTested,
    acceptanceCriteria: challenge.acceptanceCriteria,
    language: input.language,
    filename: input.filename,
    codeContent: input.codeContent,
    aiClient: options?.aiClient,
  });

  let newEvidenceCount = 0;

  runInTransaction(db, () => {
    const subRes = db
      .prepare(
        `INSERT INTO challenge_submissions (
          challenge_id, student_id, language, filename, code_content,
          passed, feedback, criteria_results_json, analysis_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        challengeId,
        studentId,
        input.language,
        input.filename,
        input.codeContent,
        evaluation.passed ? 1 : 0,
        evaluation.summaryFeedback,
        JSON.stringify(evaluation.criteriaResults),
        mode
      );

    const challengeSubmissionId = Number(subRes.lastInsertRowid);

    if (evaluation.passed) {
      db.prepare(
        `UPDATE challenges SET status = 'completed', updated_at = datetime('now') WHERE id = ?`
      ).run(challengeId);

      const allSkills = db.prepare(`SELECT id, slug FROM skills`).all() as Array<{
        id: number;
        slug: string;
      }>;
      const skillIdBySlug = new Map(allSkills.map((s) => [s.slug, s.id]));

      const insertEvidence = db.prepare(
        `INSERT INTO evidence_records (
          student_id, challenge_submission_id, skill_id, concept_name, status, confidence,
          explanation, why_supports, source_filename, start_line, end_line, excerpt, analysis_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const insertedSkills = new Set<number>();

      for (const ev of evaluation.demonstratedEvidence) {
        const resolved = resolveTaxonomySkill(ev.skill, input.language);
        const skillId = resolved ? skillIdBySlug.get(resolved.slug) : undefined;
        const targetId = skillId ?? challenge.skillId;
        if (insertedSkills.has(targetId)) continue;

        insertEvidence.run(
          studentId,
          challengeSubmissionId,
          targetId,
          ev.conceptName,
          ev.status,
          ev.confidence,
          ev.explanation,
          ev.whySupports,
          input.filename,
          ev.startLine,
          Math.max(ev.startLine, ev.endLine),
          ev.excerpt,
          mode
        );
        insertedSkills.add(targetId);
        newEvidenceCount++;
      }

      if (!insertedSkills.has(challenge.skillId)) {
        const lines = input.codeContent.replace(/\r\n/g, '\n').split('\n');
        insertEvidence.run(
          studentId,
          challengeSubmissionId,
          challenge.skillId,
          challenge.title,
          'demonstrated',
          'medium',
          `Completed targeted challenge "${challenge.title}" passing all ${evaluation.criteriaResults.length} acceptance checks.`,
          'Challenge submission directly met all defined skill acceptance criteria.',
          input.filename,
          1,
          Math.min(lines.length, 6),
          lines.slice(0, 6).join('\n'),
          mode
        );
        newEvidenceCount++;
      }
    } else if (challenge.status === 'not_started') {
      db.prepare(
        `UPDATE challenges SET status = 'in_progress', updated_at = datetime('now') WHERE id = ?`
      ).run(challengeId);
    }
  });

  return {
    challenge: getChallengeById(db, challengeId, studentId)!,
    passed: evaluation.passed,
    newEvidenceCount,
  };
}
