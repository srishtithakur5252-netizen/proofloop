import { isGeminiConfigured } from '../config.js';
import { DBInstance } from '../database/db.js';
import { DEMO_STUDENT_ID } from '../database/seed.js';
import { listChallenges } from './challengeService.js';
import { detectEvidenceGaps } from './gapService.js';
import { getSkillsCatalogAndGraph } from './skillService.js';
import { countSubmissions, listSubmissionSummaries } from './submissionService.js';

export interface DashboardSkillOverviewItem {
  label: string;
  status: 'Demonstrated' | 'Partially demonstrated' | 'Not yet demonstrated';
  evidenceCount: number;
  supportingSubmissions: number;
  clusterId: string;
}

export function getDashboardOverview(db: DBInstance, studentId = DEMO_STUDENT_ID) {
  const student = db
    .prepare(
      `SELECT id, name, course, institution, profile_type AS profileType, bio
       FROM students WHERE id = ?`
    )
    .get(studentId) as {
    id: number;
    name: string;
    course: string;
    institution: string;
    profileType: string;
    bio: string;
  };

  const totalProjectsSubmitted = countSubmissions(db, studentId);
  const recentSubmissions = listSubmissionSummaries(db, studentId, 6);
  const { skills } = getSkillsCatalogAndGraph(db, studentId);
  // Reuse precomputed `skills` to avoid duplicate taxonomy/evidence queries
  const gapReport = detectEvidenceGaps(db, studentId, skills);
  const challenges = listChallenges(db, studentId);

  const skillsWithEvidenceCount = skills.filter(
    (s) => s.visualStatus === 'evidence_available' || s.visualStatus === 'partial_evidence'
  ).length;
  const completedChallengesCount = challenges.filter((c) => c.status === 'completed').length;

  const overviewMapping: Array<{ label: string; slugs: string[]; clusterId: string }> = [
    {
      label: 'Java',
      slugs: [
        'java-variables-data-types',
        'java-conditional-statements',
        'java-loops',
        'java-methods',
        'java-strings',
        'java-recursion',
      ],
      clusterId: 'java',
    },
    {
      label: 'Python',
      slugs: [
        'python-variables',
        'python-conditional-statements',
        'python-loops',
        'python-functions',
        'python-recursion',
        'python-file-handling',
      ],
      clusterId: 'python',
    },
    {
      label: 'HTML',
      slugs: ['frontend-html-structure', 'frontend-semantic-html'],
      clusterId: 'frontend',
    },
    {
      label: 'CSS',
      slugs: [
        'frontend-css-styling',
        'frontend-flexbox',
        'frontend-css-grid',
        'frontend-responsive-design',
      ],
      clusterId: 'frontend',
    },
    {
      label: 'JavaScript',
      slugs: [
        'frontend-js-fundamentals',
        'frontend-dom-manipulation',
        'frontend-api-integration',
      ],
      clusterId: 'frontend',
    },
    {
      label: 'Problem Solving',
      slugs: ['ps-logical-reasoning', 'ps-algorithm-design', 'ps-searching', 'ps-sorting'],
      clusterId: 'problem-solving',
    },
    {
      label: 'Data Structures',
      slugs: ['java-arrays', 'python-lists', 'python-dictionaries', 'ps-data-structures'],
      clusterId: 'data-structures',
    },
    {
      label: 'Object-Oriented Programming',
      slugs: ['java-classes-objects', 'java-inheritance', 'java-polymorphism'],
      clusterId: 'oop',
    },
  ];

  const skillBySlug = new Map(skills.map((s) => [s.slug, s]));

  const skillOverview: DashboardSkillOverviewItem[] = overviewMapping.map((item) => {
    const matchedSkills = item.slugs
      .map((slug) => skillBySlug.get(slug))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    const demonstrated = matchedSkills.filter((s) => s.visualStatus === 'evidence_available').length;
    const partial = matchedSkills.filter((s) => s.visualStatus === 'partial_evidence').length;
    const totalEv = matchedSkills.reduce((sum, s) => sum + s.evidenceCount, 0);

    const projectSet = new Set<string>();
    for (const sk of matchedSkills) {
      for (const proj of sk.supportingProjects) {
        projectSet.add(`${proj.sourceType}-${proj.id}`);
      }
    }

    let status: DashboardSkillOverviewItem['status'] = 'Not yet demonstrated';
    if (demonstrated > 0 && partial === 0) {
      status = 'Demonstrated';
    } else if (demonstrated > 0 && item.label === 'Object-Oriented Programming') {
      status = demonstrated >= 2 ? 'Demonstrated' : 'Partially demonstrated';
    } else if (demonstrated > 0) {
      status = 'Demonstrated';
    } else if (partial > 0) {
      status = 'Partially demonstrated';
    }

    return {
      label: item.label,
      status,
      evidenceCount: totalEv,
      supportingSubmissions: projectSet.size,
      clusterId: item.clusterId,
    };
  });

  const topDemonstrated = skills
    .filter((s) => s.visualStatus === 'evidence_available')
    .slice(0, 3)
    .map((s) => s.name);
  const topGap = gapReport.gaps[0];

  const aiInsight =
    topDemonstrated.length > 0 && topGap
      ? `Your verified submissions currently demonstrate ${topDemonstrated.join(', ')}. However, your profile shows ${topGap.gapType === 'partial_evidence' ? 'only partial' : 'insufficient'} evidence for ${topGap.skillName}.`
      : topDemonstrated.length > 0
        ? `Your submissions provide concrete evidence for ${topDemonstrated.join(', ')}. Upload additional work or complete challenges to broaden coverage.`
        : 'No analyzed submissions recorded yet. Upload code or complete a ProofLoop challenge to establish verified skill evidence.';

  const recommendedChallenge =
    challenges.find((c) => c.status !== 'completed') ?? challenges[0] ?? null;

  return {
    student,
    summary: {
      projectsSubmitted: totalProjectsSubmitted,
      skillsWithEvidence: skillsWithEvidenceCount,
      evidenceGaps: gapReport.gaps.length,
      challengesCompleted: completedChallengesCount,
    },
    skillOverview,
    recentSubmissions,
    aiInsight,
    topGap: topGap ?? null,
    recommendedChallenge,
    aiEngineStatus: {
      geminiConfigured: isGeminiConfigured(),
      activeMode: isGeminiConfigured() ? 'live' : 'demo',
    },
  };
}
