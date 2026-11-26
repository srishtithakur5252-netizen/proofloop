import { DBInstance } from '../database/db.js';
import { DEMO_STUDENT_ID } from '../database/seed.js';
import { GRAPH_CLUSTERS, GraphClusterId } from '../database/taxonomy.js';
import { DeclareSkillInput } from '../schemas/skillSchemas.js';

export type VisualSkillStatus = 'evidence_available' | 'partial_evidence' | 'not_demonstrated';

export interface EvidenceRecordDTO {
  id: number;
  submissionId: number | null;
  challengeSubmissionId: number | null;
  projectName: string;
  skillId: number;
  skillSlug: string;
  skillName: string;
  conceptName: string;
  status: string;
  confidence: string;
  explanation: string;
  whySupports: string;
  sourceFilename: string;
  startLine: number;
  endLine: number;
  excerpt: string;
  analysisMode: string;
  createdAt: string;
}

export interface SkillSummaryDTO {
  id: number;
  slug: string;
  name: string;
  category: string;
  graphCluster: GraphClusterId;
  description: string;
  visualStatus: VisualSkillStatus;
  evidenceStrength: 'Strong' | 'Moderate' | 'Initial' | 'None';
  supportingSubmissionsCount: number;
  evidenceCount: number;
  isDeclared: boolean;
  declaredLevel: string | null;
  supportingProjects: Array<{ id: number; name: string; language: string; sourceType: 'submission' | 'challenge' }>;
  evidenceExcerpts: EvidenceRecordDTO[];
}

export interface GraphClusterNodeDTO {
  id: GraphClusterId;
  name: string;
  description: string;
  angleDeg: number;
  visualStatus: VisualSkillStatus;
  evidenceStrength: 'Strong' | 'Moderate' | 'Initial' | 'None';
  supportingSubmissionsCount: number;
  demonstratedSkillsCount: number;
  partialSkillsCount: number;
  totalSkillsCount: number;
  connectedProjects: Array<{ id: number; name: string; language: string }>;
  skills: SkillSummaryDTO[];
  evidenceExcerpts: EvidenceRecordDTO[];
  missingSkills: Array<{ id: number; slug: string; name: string; description: string }>;
  suggestedChallenge: {
    id?: number;
    title: string;
    skillSlug: string;
    skillName: string;
  } | null;
}

function computeStrength(
  demonstratedCount: number,
  partialCount: number,
  highConfidenceCount: number
): { visualStatus: VisualSkillStatus; evidenceStrength: 'Strong' | 'Moderate' | 'Initial' | 'None' } {
  if (demonstratedCount > 0) {
    if (demonstratedCount >= 2 || highConfidenceCount >= 1) {
      return {
        visualStatus: 'evidence_available',
        evidenceStrength: demonstratedCount >= 2 ? 'Strong' : 'Moderate',
      };
    }
    return { visualStatus: 'evidence_available', evidenceStrength: 'Moderate' };
  }
  if (partialCount > 0) {
    return { visualStatus: 'partial_evidence', evidenceStrength: 'Initial' };
  }
  return { visualStatus: 'not_demonstrated', evidenceStrength: 'None' };
}

export function getAllEvidenceRecords(
  db: DBInstance,
  studentId = DEMO_STUDENT_ID
): EvidenceRecordDTO[] {
  const rows = db
    .prepare(
      `
      SELECT
        er.id,
        er.submission_id AS submissionId,
        er.challenge_submission_id AS challengeSubmissionId,
        COALESCE(s.project_name, 'Challenge: ' || c.title, 'Verified Submission') AS projectName,
        er.skill_id AS skillId,
        sk.slug AS skillSlug,
        sk.name AS skillName,
        er.concept_name AS conceptName,
        er.status,
        er.confidence,
        er.explanation,
        er.why_supports AS whySupports,
        er.source_filename AS sourceFilename,
        er.start_line AS startLine,
        er.end_line AS endLine,
        er.excerpt,
        er.analysis_mode AS analysisMode,
        er.created_at AS createdAt
      FROM evidence_records er
      JOIN skills sk ON sk.id = er.skill_id
      LEFT JOIN submissions s ON s.id = er.submission_id
      LEFT JOIN challenge_submissions cs ON cs.id = er.challenge_submission_id
      LEFT JOIN challenges c ON c.id = cs.challenge_id
      WHERE er.student_id = ?
      ORDER BY er.created_at DESC, er.id DESC
    `
    )
    .all(studentId) as EvidenceRecordDTO[];

  return rows;
}

export function getSkillsCatalogAndGraph(
  db: DBInstance,
  studentId = DEMO_STUDENT_ID
): {
  skills: SkillSummaryDTO[];
  clusters: GraphClusterNodeDTO[];
} {
  const skillRows = db
    .prepare(
      `SELECT id, slug, name, category, graph_cluster AS graphCluster, description, display_order AS displayOrder
       FROM skills ORDER BY display_order ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    graphCluster: GraphClusterId;
    description: string;
    displayOrder: number;
  }>;

  const declaredRows = db
    .prepare(`SELECT skill_id AS skillId, declared_level AS declaredLevel FROM declared_skills WHERE student_id = ?`)
    .all(studentId) as Array<{ skillId: number; declaredLevel: string }>;
  const declaredMap = new Map(declaredRows.map((d) => [d.skillId, d.declaredLevel]));

  const allEvidence = getAllEvidenceRecords(db, studentId);
  const subLangRows = db
    .prepare(`SELECT id, project_name AS projectName, language FROM submissions WHERE student_id = ?`)
    .all(studentId) as Array<{ id: number; projectName: string; language: string }>;
  const subMap = new Map(subLangRows.map((s) => [s.id, s]));

  const activeChallenges = db
    .prepare(
      `SELECT id, skill_id AS skillId, title, status FROM challenges WHERE student_id = ? AND status != 'completed' ORDER BY id DESC`
    )
    .all(studentId) as Array<{ id: number; skillId: number; title: string; status: string }>;

  const skills: SkillSummaryDTO[] = skillRows.map((sk) => {
    const ev = allEvidence.filter((e) => e.skillId === sk.id);
    const demonstrated = ev.filter((e) => e.status === 'demonstrated');
    const partial = ev.filter((e) => e.status === 'partially_demonstrated');
    const highConf = demonstrated.filter((e) => e.confidence === 'high');

    const { visualStatus, evidenceStrength } = computeStrength(
      demonstrated.length,
      partial.length,
      highConf.length
    );

    const projectMap = new Map<
      string,
      { id: number; name: string; language: string; sourceType: 'submission' | 'challenge' }
    >();
    for (const record of ev) {
      if (record.submissionId) {
        const sub = subMap.get(record.submissionId);
        if (sub) {
          projectMap.set(`sub-${sub.id}`, {
            id: sub.id,
            name: sub.projectName,
            language: sub.language,
            sourceType: 'submission',
          });
        }
      } else if (record.challengeSubmissionId) {
        projectMap.set(`chal-${record.challengeSubmissionId}`, {
          id: record.challengeSubmissionId,
          name: record.projectName,
          language: 'Challenge',
          sourceType: 'challenge',
        });
      }
    }

    return {
      id: sk.id,
      slug: sk.slug,
      name: sk.name,
      category: sk.category,
      graphCluster: sk.graphCluster,
      description: sk.description,
      visualStatus,
      evidenceStrength,
      supportingSubmissionsCount: projectMap.size,
      evidenceCount: ev.length,
      isDeclared: declaredMap.has(sk.id),
      declaredLevel: declaredMap.get(sk.id) ?? null,
      supportingProjects: Array.from(projectMap.values()),
      evidenceExcerpts: ev,
    };
  });

  const clusters: GraphClusterNodeDTO[] = GRAPH_CLUSTERS.map((clusterDef) => {
    const clusterSkills = skills.filter((s) => s.graphCluster === clusterDef.id);
    const demonstratedCount = clusterSkills.filter((s) => s.visualStatus === 'evidence_available').length;
    const partialCount = clusterSkills.filter((s) => s.visualStatus === 'partial_evidence').length;

    const projectMap = new Map<number, { id: number; name: string; language: string }>();
    const clusterExcerpts: EvidenceRecordDTO[] = [];

    for (const sk of clusterSkills) {
      for (const proj of sk.supportingProjects) {
        if (proj.sourceType === 'submission') {
          projectMap.set(proj.id, { id: proj.id, name: proj.name, language: proj.language });
        }
      }
      clusterExcerpts.push(...sk.evidenceExcerpts);
    }

    let visualStatus: VisualSkillStatus = 'not_demonstrated';
    let evidenceStrength: 'Strong' | 'Moderate' | 'Initial' | 'None' = 'None';

    if (demonstratedCount > 0) {
      if (demonstratedCount >= 2 && partialCount === 0) {
        visualStatus = 'evidence_available';
        evidenceStrength = 'Strong';
      } else if (demonstratedCount >= 2) {
        visualStatus = 'evidence_available';
        evidenceStrength = 'Moderate';
      } else {
        visualStatus = clusterSkills.some((s) => s.visualStatus === 'not_demonstrated')
          ? 'partial_evidence'
          : 'evidence_available';
        evidenceStrength = 'Moderate';
      }
      // If cluster has >= 2 demonstrated skills (like Java or Python or Frontend), mark green; if only partial or 1 skill with declared gaps, allow partial amber
      if (clusterDef.id === 'oop' && demonstratedCount === 0 && partialCount > 0) {
        visualStatus = 'partial_evidence';
        evidenceStrength = 'Initial';
      } else if (demonstratedCount >= 2) {
        visualStatus = 'evidence_available';
      }
    } else if (partialCount > 0) {
      visualStatus = 'partial_evidence';
      evidenceStrength = 'Initial';
    }

    const missingSkills = clusterSkills
      .filter((s) => s.visualStatus !== 'evidence_available')
      .map((s) => ({ id: s.id, slug: s.slug, name: s.name, description: s.description }));

    const matchingChallenge = activeChallenges.find((c) =>
      clusterSkills.some((s) => s.id === c.skillId)
    );
    const fallbackGapSkill = missingSkills[0] ?? clusterSkills[0];

    return {
      id: clusterDef.id,
      name: clusterDef.name,
      description: clusterDef.description,
      angleDeg: clusterDef.angleDeg,
      visualStatus,
      evidenceStrength,
      supportingSubmissionsCount: projectMap.size,
      demonstratedSkillsCount: demonstratedCount,
      partialSkillsCount: partialCount,
      totalSkillsCount: clusterSkills.length,
      connectedProjects: Array.from(projectMap.values()),
      skills: clusterSkills,
      evidenceExcerpts: clusterExcerpts.slice(0, 8),
      missingSkills,
      suggestedChallenge: matchingChallenge
        ? {
            id: matchingChallenge.id,
            title: matchingChallenge.title,
            skillSlug:
              clusterSkills.find((s) => s.id === matchingChallenge.skillId)?.slug ??
              fallbackGapSkill?.slug ??
              '',
            skillName:
              clusterSkills.find((s) => s.id === matchingChallenge.skillId)?.name ??
              fallbackGapSkill?.name ??
              clusterDef.name,
          }
        : fallbackGapSkill
          ? {
              title: `Practice ${fallbackGapSkill.name}`,
              skillSlug: fallbackGapSkill.slug,
              skillName: fallbackGapSkill.name,
            }
          : null,
    };
  });

  return { skills, clusters };
}

export function getSkillDetail(
  db: DBInstance,
  idOrSlug: string,
  studentId = DEMO_STUDENT_ID
): SkillSummaryDTO | null {
  const { skills } = getSkillsCatalogAndGraph(db, studentId);
  const numericId = Number(idOrSlug);
  const found = Number.isInteger(numericId) && numericId > 0
    ? skills.find((s) => s.id === numericId)
    : skills.find((s) => s.slug === idOrSlug);
  return found ?? null;
}

export function listDeclaredSkills(db: DBInstance, studentId = DEMO_STUDENT_ID) {
  return db
    .prepare(
      `
      SELECT
        ds.id,
        ds.skill_id AS skillId,
        sk.slug AS skillSlug,
        sk.name AS skillName,
        sk.category,
        ds.declared_level AS declaredLevel,
        ds.notes,
        ds.created_at AS createdAt
      FROM declared_skills ds
      JOIN skills sk ON sk.id = ds.skill_id
      WHERE ds.student_id = ?
      ORDER BY sk.display_order ASC
    `
    )
    .all(studentId);
}

export function upsertDeclaredSkill(
  db: DBInstance,
  input: DeclareSkillInput,
  studentId = DEMO_STUDENT_ID
) {
  const skill = db
    .prepare('SELECT id, slug, name FROM skills WHERE slug = ?')
    .get(input.skillSlug) as { id: number; slug: string; name: string } | undefined;

  if (!skill) {
    return null;
  }

  db.prepare(
    `
    INSERT INTO declared_skills (student_id, skill_id, declared_level, notes)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(student_id, skill_id) DO UPDATE SET
      declared_level = excluded.declared_level,
      notes = excluded.notes
  `
  ).run(studentId, skill.id, input.declaredLevel, input.notes ?? '');

  return listDeclaredSkills(db, studentId);
}

export function deleteDeclaredSkill(
  db: DBInstance,
  skillId: number,
  studentId = DEMO_STUDENT_ID
): boolean {
  const res = db
    .prepare('DELETE FROM declared_skills WHERE student_id = ? AND skill_id = ?')
    .run(studentId, skillId);
  return res.changes > 0;
}
