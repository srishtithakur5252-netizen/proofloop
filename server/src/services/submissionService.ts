import {
  AIClientAdapter,
  AnalysisStage,
  analyzeSubmissionWithAI,
} from '../ai/analyzeSubmission.js';
import { DBInstance, runInTransaction } from '../database/db.js';
import { DEMO_STUDENT_ID } from '../database/seed.js';
import { resolveTaxonomySkill } from '../database/taxonomy.js';
import { AIAnalysisResponse } from '../schemas/aiSchemas.js';
import { CreateSubmissionInput, SupportedLanguage } from '../schemas/submissionSchemas.js';

export interface DetectedSkillBadge {
  skillId: number;
  skillSlug: string;
  skillName: string;
  status: string;
  confidence: string;
}

export interface SubmissionDTO {
  id: number;
  studentId: number;
  projectName: string;
  language: SupportedLanguage;
  filename: string;
  description: string;
  codeContent: string;
  analysisStatus: 'pending' | 'processing' | 'completed' | 'failed';
  analysisMode: 'live' | 'demo' | 'none';
  analysisStage: string;
  analysisError: string | null;
  analysis: AIAnalysisResponse | null;
  isDemoSample: boolean;
  analyzedAt: string | null;
  createdAt: string;
  skillsDetected: DetectedSkillBadge[];
}

export interface SubmissionSummaryDTO {
  id: number;
  projectName: string;
  language: SupportedLanguage;
  filename: string;
  createdAt: string;
  analysisStatus: SubmissionDTO['analysisStatus'];
  analysisMode: SubmissionDTO['analysisMode'];
  isDemoSample: boolean;
  skillsDetected: DetectedSkillBadge[];
}

interface SubmissionRow {
  id: number;
  student_id: number;
  project_name: string;
  language: SupportedLanguage;
  filename: string;
  description: string;
  code_content: string;
  analysis_status: SubmissionDTO['analysisStatus'];
  analysis_mode: SubmissionDTO['analysisMode'];
  analysis_stage: string;
  analysis_error: string | null;
  analysis_json: string | null;
  is_demo_sample: number;
  analyzed_at: string | null;
  created_at: string;
}

interface SubmissionSummaryRow {
  id: number;
  project_name: string;
  language: SupportedLanguage;
  filename: string;
  created_at: string;
  analysis_status: SubmissionDTO['analysisStatus'];
  analysis_mode: SubmissionDTO['analysisMode'];
  is_demo_sample: number;
}

interface DetectedSkillRow extends DetectedSkillBadge {
  submissionId: number;
}

/**
 * Fetches detected skills for multiple submission IDs in a single SQL query (eliminating N+1 queries).
 */
function fetchDetectedSkillsBatch(
  db: DBInstance,
  submissionIds: number[]
): Map<number, DetectedSkillBadge[]> {
  const result = new Map<number, DetectedSkillBadge[]>();
  if (submissionIds.length === 0) return result;

  const placeholders = submissionIds.map(() => '?').join(', ');
  const rows = db
    .prepare(
      `
      SELECT
        er.submission_id AS submissionId,
        er.skill_id AS skillId,
        sk.slug AS skillSlug,
        sk.name AS skillName,
        er.status,
        er.confidence
      FROM evidence_records er
      JOIN skills sk ON sk.id = er.skill_id
      WHERE er.submission_id IN (${placeholders})
      ORDER BY er.id ASC
    `
    )
    .all(...submissionIds) as DetectedSkillRow[];

  for (const row of rows) {
    const list = result.get(row.submissionId) ?? [];
    list.push({
      skillId: row.skillId,
      skillSlug: row.skillSlug,
      skillName: row.skillName,
      status: row.status,
      confidence: row.confidence,
    });
    result.set(row.submissionId, list);
  }

  return result;
}

function hydrateSubmissionRow(
  row: SubmissionRow,
  detectedSkills: DetectedSkillBadge[]
): SubmissionDTO {
  let parsedAnalysis: AIAnalysisResponse | null = null;
  if (row.analysis_json) {
    try {
      parsedAnalysis = JSON.parse(row.analysis_json) as AIAnalysisResponse;
    } catch {
      parsedAnalysis = null;
    }
  }

  return {
    id: row.id,
    studentId: row.student_id,
    projectName: row.project_name,
    language: row.language,
    filename: row.filename,
    description: row.description,
    codeContent: row.code_content,
    analysisStatus: row.analysis_status,
    analysisMode: row.analysis_mode,
    analysisStage: row.analysis_stage,
    analysisError: row.analysis_error ?? null,
    analysis: parsedAnalysis,
    isDemoSample: Boolean(row.is_demo_sample),
    analyzedAt: row.analyzed_at ?? null,
    createdAt: row.created_at,
    skillsDetected: detectedSkills,
  };
}

export function countSubmissions(db: DBInstance, studentId = DEMO_STUDENT_ID): number {
  const row = db
    .prepare(`SELECT COUNT(*) AS count FROM submissions WHERE student_id = ?`)
    .get(studentId) as { count: number };
  return row.count;
}

export function listSubmissionSummaries(
  db: DBInstance,
  studentId = DEMO_STUDENT_ID,
  limit = 6
): SubmissionSummaryDTO[] {
  const rows = db
    .prepare(
      `SELECT id, project_name, language, filename, created_at, analysis_status, analysis_mode, is_demo_sample
       FROM submissions
       WHERE student_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`
    )
    .all(studentId, limit) as SubmissionSummaryRow[];

  const skillsMap = fetchDetectedSkillsBatch(
    db,
    rows.map((r) => r.id)
  );

  return rows.map((row) => ({
    id: row.id,
    projectName: row.project_name,
    language: row.language,
    filename: row.filename,
    createdAt: row.created_at,
    analysisStatus: row.analysis_status,
    analysisMode: row.analysis_mode,
    isDemoSample: Boolean(row.is_demo_sample),
    skillsDetected: skillsMap.get(row.id) ?? [],
  }));
}

export function listSubmissions(
  db: DBInstance,
  studentId = DEMO_STUDENT_ID,
  limit = 50,
  offset = 0
): SubmissionDTO[] {
  const rows = db
    .prepare(
      `SELECT * FROM submissions WHERE student_id = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`
    )
    .all(studentId, limit, offset) as SubmissionRow[];

  const skillsMap = fetchDetectedSkillsBatch(
    db,
    rows.map((r) => r.id)
  );

  return rows.map((r) => hydrateSubmissionRow(r, skillsMap.get(r.id) ?? []));
}

export function getSubmissionById(
  db: DBInstance,
  submissionId: number,
  studentId = DEMO_STUDENT_ID
): SubmissionDTO | null {
  const row = db
    .prepare(`SELECT * FROM submissions WHERE id = ? AND student_id = ?`)
    .get(submissionId, studentId) as SubmissionRow | undefined;
  if (!row) return null;

  const skillsMap = fetchDetectedSkillsBatch(db, [row.id]);
  return hydrateSubmissionRow(row, skillsMap.get(row.id) ?? []);
}

export function createSubmission(
  db: DBInstance,
  input: CreateSubmissionInput,
  studentId = DEMO_STUDENT_ID
): SubmissionDTO {
  const res = db
    .prepare(
      `
      INSERT INTO submissions (
        student_id, project_name, language, filename, description, code_content,
        analysis_status, analysis_mode, analysis_stage, is_demo_sample
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'none', 'received', 0)
    `
    )
    .run(
      studentId,
      input.projectName,
      input.language,
      input.filename,
      input.description ?? '',
      input.codeContent
    );

  return getSubmissionById(db, Number(res.lastInsertRowid), studentId)!;
}

export function deleteSubmission(
  db: DBInstance,
  submissionId: number,
  studentId = DEMO_STUDENT_ID
): boolean {
  const res = db
    .prepare(`DELETE FROM submissions WHERE id = ? AND student_id = ?`)
    .run(submissionId, studentId);
  return res.changes > 0;
}

function updateStage(db: DBInstance, submissionId: number, stage: AnalysisStage): void {
  const status = stage === 'completed' ? 'completed' : stage === 'failed' ? 'failed' : 'processing';
  db.prepare(
    `UPDATE submissions SET analysis_status = ?, analysis_stage = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status, stage, submissionId);
}

export async function runSubmissionAnalysis(
  db: DBInstance,
  submissionId: number,
  options?: {
    studentId?: number;
    forceMode?: 'live' | 'demo';
    aiClient?: AIClientAdapter;
  }
): Promise<SubmissionDTO> {
  const studentId = options?.studentId ?? DEMO_STUDENT_ID;
  const existing = getSubmissionById(db, submissionId, studentId);
  if (!existing) {
    throw new Error('Submission not found.');
  }

  db.prepare(
    `UPDATE submissions SET analysis_status = 'processing', analysis_stage = 'received', analysis_error = NULL, updated_at = datetime('now') WHERE id = ?`
  ).run(submissionId);

  try {
    const { mode, analysis } = await analyzeSubmissionWithAI({
      projectName: existing.projectName,
      language: existing.language,
      filename: existing.filename,
      description: existing.description,
      codeContent: existing.codeContent,
      forceMode: options?.forceMode,
      aiClient: options?.aiClient,
      onStage: (stage) => updateStage(db, submissionId, stage),
    });

    runInTransaction(db, () => {
      db.prepare(
        `UPDATE submissions SET
          analysis_status = 'completed',
          analysis_mode = ?,
          analysis_stage = 'completed',
          analysis_error = NULL,
          analysis_json = ?,
          analyzed_at = datetime('now'),
          updated_at = datetime('now')
        WHERE id = ?`
      ).run(mode, JSON.stringify(analysis), submissionId);

      // Replace prior evidence records for idempotent retries without duplicates
      db.prepare(`DELETE FROM evidence_records WHERE submission_id = ?`).run(submissionId);

      const allSkills = db.prepare(`SELECT id, slug FROM skills`).all() as Array<{
        id: number;
        slug: string;
      }>;
      const skillIdBySlug = new Map(allSkills.map((s) => [s.slug, s.id]));

      const insertEvidence = db.prepare(
        `INSERT INTO evidence_records (
          student_id, submission_id, skill_id, concept_name, status, confidence,
          explanation, why_supports, source_filename, start_line, end_line, excerpt, analysis_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const insertedSkillIds = new Set<number>();

      for (const se of analysis.skillEvidence) {
        if (se.status === 'insufficient_evidence') continue;

        const taxonomySkill = resolveTaxonomySkill(se.skill, existing.language);
        if (!taxonomySkill) continue;

        const skillId = skillIdBySlug.get(taxonomySkill.slug);
        if (!skillId || insertedSkillIds.has(skillId)) continue;

        const refIndex = se.evidenceReferences[0] ?? 0;
        const concept = analysis.concepts[refIndex] ?? analysis.concepts[0];
        const snippet = concept?.evidence[0];
        if (!snippet) continue;

        insertEvidence.run(
          studentId,
          submissionId,
          skillId,
          concept.name,
          se.status,
          se.confidence,
          se.explanation,
          se.whySupports,
          snippet.file || existing.filename,
          snippet.startLine,
          Math.max(snippet.startLine, snippet.endLine),
          snippet.excerpt,
          mode
        );
        insertedSkillIds.add(skillId);
      }
    });

    return getSubmissionById(db, submissionId, studentId)!;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed unexpectedly.';
    db.prepare(
      `UPDATE submissions SET
        analysis_status = 'failed',
        analysis_stage = 'failed',
        analysis_error = ?,
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(message, submissionId);
    throw err;
  }
}
