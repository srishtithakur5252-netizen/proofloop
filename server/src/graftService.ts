import path from 'node:path';
import { config, isGeminiConfigured } from './config.js';
import { DBInstance, initializeDatabase } from './database/db.js';
import { ensureSeededIfEmpty, seedDemoData } from './database/seed.js';
import {
  generateChallengeSchema,
  submitChallengeSchema,
} from './schemas/challengeSchemas.js';
import { declareSkillSchema } from './schemas/skillSchemas.js';
import {
  LANGUAGE_EXTENSIONS,
  SupportedLanguage,
  createSubmissionSchema,
} from './schemas/submissionSchemas.js';
import {
  generateTargetedChallenge,
  listChallenges as listChallengesFromDb,
  setChallengeStatus,
  submitChallengeSolution as submitChallengeToDb,
} from './services/challengeService.js';
import { getDashboardOverview as getDashboardFromDb } from './services/dashboardService.js';
import { detectEvidenceGaps } from './services/gapService.js';
import {
  deleteDeclaredSkill,
  getAllEvidenceRecords,
  getSkillDetail as getSkillDetailFromDb,
  getSkillsCatalogAndGraph,
  upsertDeclaredSkill,
} from './services/skillService.js';
import {
  countSubmissions,
  createSubmission,
  deleteSubmission as deleteSubmissionFromDb,
  getSubmissionById as getSubmissionFromDb,
  listSubmissions as listSubmissionsFromDb,
  runSubmissionAnalysis,
} from './services/submissionService.js';
import { sanitizeSafeFilename } from './utils/security.js';

let sharedDb: DBInstance | null = null;

function getDb(): DBInstance {
  if (!sharedDb) {
    sharedDb = initializeDatabase(config.databasePath);
    ensureSeededIfEmpty(sharedDb);
  }
  return sharedDb;
}

export class ServiceHealth {
  status: string = 'ok';
  service: string = 'ProofLoop Graftcode Service';
  aiMode: string = 'demo';
  geminiConfigured: boolean = false;
}

export class ProofMetricsSummary {
  studentName: string = '';
  institution: string = '';
  projectsSubmitted: number = 0;
  skillsWithEvidence: number = 0;
  evidenceGaps: number = 0;
  challengesCompleted: number = 0;
  aiInsight: string = '';
}

/**
 * Stateless Graftcode facade exposing ProofLoop's core domain capabilities.
 * Hosted via Graftcode Gateway (`gg`) and linked to the Graftcode project key.
 */
export class ProofLoopService {
  static getHealth(): ServiceHealth {
    getDb();
    const health = new ServiceHealth();
    health.status = 'ok';
    health.service = 'ProofLoop Graftcode Service';
    health.aiMode = isGeminiConfigured() ? 'live' : 'demo';
    health.geminiConfigured = isGeminiConfigured();
    return health;
  }

  static getProofSummary(): ProofMetricsSummary {
    const overview = getDashboardFromDb(getDb());
    const metrics = new ProofMetricsSummary();
    metrics.studentName = overview.student.name;
    metrics.institution = overview.student.institution;
    metrics.projectsSubmitted = overview.summary.projectsSubmitted;
    metrics.skillsWithEvidence = overview.summary.skillsWithEvidence;
    metrics.evidenceGaps = overview.summary.evidenceGaps;
    metrics.challengesCompleted = overview.summary.challengesCompleted;
    metrics.aiInsight = overview.aiInsight;
    return metrics;
  }

  static getDashboardJson(): string {
    return JSON.stringify(getDashboardFromDb(getDb()));
  }

  static listSubmissionsJson(limit: number, offset: number): string {
    const db = getDb();
    const safeLimit = Math.min(Math.max(1, Math.trunc(limit || 50)), 100);
    const safeOffset = Math.max(0, Math.trunc(offset || 0));
    return JSON.stringify({
      submissions: listSubmissionsFromDb(db, undefined, safeLimit, safeOffset),
      pagination: {
        limit: safeLimit,
        offset: safeOffset,
        total: countSubmissions(db),
      },
    });
  }

  static getSubmissionJson(submissionId: number): string {
    const submission = getSubmissionFromDb(getDb(), Math.trunc(submissionId));
    if (!submission) {
      throw new Error('Submission not found.');
    }
    return JSON.stringify({ submission });
  }

  static async submitAndAnalyzeCodeJson(
    projectName: string,
    language: string,
    filename: string,
    description: string,
    codeContent: string
  ): Promise<string> {
    const safeName = sanitizeSafeFilename(filename);
    const parsed = createSubmissionSchema.parse({
      projectName,
      language,
      filename: safeName,
      description,
      codeContent,
    });

    const ext = path.extname(safeName).toLowerCase();
    const allowedExts = LANGUAGE_EXTENSIONS[parsed.language as SupportedLanguage];
    if (!safeName || !ext || !allowedExts.includes(ext)) {
      throw new Error(
        `Filename "${filename}" must use a valid ${parsed.language} extension (${allowedExts.join(', ')}).`
      );
    }

    const db = getDb();
    const created = createSubmission(db, parsed);
    const analyzed = await runSubmissionAnalysis(db, created.id);
    return JSON.stringify({ submission: analyzed });
  }

  static deleteSubmission(submissionId: number): boolean {
    return deleteSubmissionFromDb(getDb(), Math.trunc(submissionId));
  }

  static getSkillsAndGraphJson(): string {
    const db = getDb();
    const catalog = getSkillsCatalogAndGraph(db);
    const evidenceRecords = getAllEvidenceRecords(db);
    return JSON.stringify({
      skills: catalog.skills,
      clusters: catalog.clusters,
      evidenceRecords,
    });
  }

  static getSkillDetailJson(idOrSlug: string): string {
    const skill = getSkillDetailFromDb(getDb(), idOrSlug);
    if (!skill) {
      throw new Error('Skill not found.');
    }
    return JSON.stringify({ skill });
  }

  static getEvidenceGapsJson(): string {
    return JSON.stringify(detectEvidenceGaps(getDb()));
  }

  static declareSkillJson(skillSlug: string, declaredLevel: string, notes: string): string {
    const parsed = declareSkillSchema.parse({
      skillSlug,
      declaredLevel: declaredLevel || 'familiar',
      notes: notes || '',
    });
    const declaredSkills = upsertDeclaredSkill(getDb(), parsed);
    if (!declaredSkills) {
      throw new Error(`Skill "${skillSlug}" was not found in the ProofLoop taxonomy.`);
    }
    return JSON.stringify({ declaredSkills });
  }

  static removeDeclaredSkill(skillId: number): boolean {
    return deleteDeclaredSkill(getDb(), Math.trunc(skillId));
  }

  static listChallengesJson(): string {
    return JSON.stringify({ challenges: listChallengesFromDb(getDb()) });
  }

  static async generateChallengeJson(skillSlug: string, difficulty: string): Promise<string> {
    const parsed = generateChallengeSchema.parse({
      skillSlug: skillSlug || undefined,
      difficulty: difficulty || undefined,
    });
    const challenge = await generateTargetedChallenge(getDb(), parsed);
    return JSON.stringify({ challenge });
  }

  static startChallengeJson(challengeId: number): string {
    const challenge = setChallengeStatus(getDb(), Math.trunc(challengeId), 'in_progress');
    if (!challenge) {
      throw new Error('Challenge not found.');
    }
    return JSON.stringify({ challenge });
  }

  static async submitChallengeSolutionJson(
    challengeId: number,
    language: string,
    filename: string,
    codeContent: string
  ): Promise<string> {
    const safeName = sanitizeSafeFilename(filename);
    const parsed = submitChallengeSchema.parse({
      language,
      filename: safeName,
      codeContent,
    });
    const result = await submitChallengeToDb(getDb(), Math.trunc(challengeId), parsed);
    return JSON.stringify(result);
  }

  static resetDemoDataJson(): string {
    const db = getDb();
    seedDemoData(db);
    return JSON.stringify({
      reset: true,
      message: 'Fictional demo profile and sample submissions have been restored.',
      dashboard: getDashboardFromDb(db),
    });
  }
}
