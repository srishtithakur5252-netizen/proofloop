export type SupportedLanguage = 'Java' | 'Python' | 'JavaScript' | 'TypeScript' | 'HTML' | 'CSS';

export type VisualSkillStatus = 'evidence_available' | 'partial_evidence' | 'not_demonstrated';

export interface EvidenceSnippet {
  file: string;
  startLine: number;
  endLine: number;
  excerpt: string;
}

export interface AnalyzedConcept {
  name: string;
  description: string;
  evidence: EvidenceSnippet[];
}

export interface SkillEvidenceItem {
  skill: string;
  status: 'demonstrated' | 'partially_demonstrated' | 'mentioned_only' | 'insufficient_evidence';
  confidence: 'high' | 'medium' | 'low';
  explanation: string;
  whySupports: string;
  evidenceReferences: number[];
}

export interface AIAnalysisResponse {
  projectSummary: string;
  language: string;
  concepts: AnalyzedConcept[];
  skillEvidence: SkillEvidenceItem[];
  evidenceQuality: {
    overallAssessment: string;
    strengths: string[];
    limitations: string[];
    uncertaintyNote: string;
  };
  potentialGaps: Array<{
    skill: string;
    reason: string;
    missingConcepts: string[];
    recommendedAction: string;
  }>;
  recommendations: Array<{
    title: string;
    skill: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    summary?: string;
  }>;
  suggestedImprovements: string[];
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
  skillsDetected: Array<{
    skillId: number;
    skillSlug: string;
    skillName: string;
    status: string;
    confidence: string;
  }>;
}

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
  graphCluster: 'java' | 'python' | 'frontend' | 'problem-solving' | 'data-structures' | 'oop';
  description: string;
  visualStatus: VisualSkillStatus;
  evidenceStrength: 'Strong' | 'Moderate' | 'Initial' | 'None';
  supportingSubmissionsCount: number;
  evidenceCount: number;
  isDeclared: boolean;
  declaredLevel: string | null;
  supportingProjects: Array<{
    id: number;
    name: string;
    language: string;
    sourceType: 'submission' | 'challenge';
  }>;
  evidenceExcerpts: EvidenceRecordDTO[];
}

export interface GraphClusterNodeDTO {
  id: 'java' | 'python' | 'frontend' | 'problem-solving' | 'data-structures' | 'oop';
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

export interface DeclaredSkillDTO {
  id: number;
  skillId: number;
  skillSlug: string;
  skillName: string;
  category: string;
  declaredLevel: 'beginner' | 'intermediate' | 'familiar';
  notes: string;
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
  starterLanguage: SupportedLanguage;
  generatedMode: 'live' | 'demo';
  isDemoSample: boolean;
  createdAt: string;
  latestSubmission: {
    id: number;
    language: string;
    filename: string;
    passed: boolean;
    feedback: string;
    criteriaResults: Array<{ criterion: string; met: boolean; observation: string }>;
    analysisMode: string;
    createdAt: string;
  } | null;
}

export interface DashboardResponse {
  student: {
    id: number;
    name: string;
    course: string;
    institution: string;
    profileType: string;
    bio: string;
  };
  summary: {
    projectsSubmitted: number;
    skillsWithEvidence: number;
    evidenceGaps: number;
    challengesCompleted: number;
  };
  skillOverview: Array<{
    label: string;
    status: 'Demonstrated' | 'Partially demonstrated' | 'Not yet demonstrated';
    evidenceCount: number;
    supportingSubmissions: number;
    clusterId: string;
  }>;
  recentSubmissions: Array<{
    id: number;
    projectName: string;
    language: SupportedLanguage;
    filename: string;
    createdAt: string;
    analysisStatus: string;
    analysisMode: string;
    isDemoSample: boolean;
    skillsDetected: Array<{
      skillId: number;
      skillSlug: string;
      skillName: string;
      status: string;
      confidence: string;
    }>;
  }>;
  aiInsight: string;
  topGap: EvidenceGapDTO | null;
  recommendedChallenge: ChallengeDTO | null;
  aiEngineStatus: {
    geminiConfigured: boolean;
    activeMode: 'live' | 'demo';
  };
}
