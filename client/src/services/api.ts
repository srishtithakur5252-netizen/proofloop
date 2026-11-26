import { demoFallback } from '../data/demoFallback';
import {
  ChallengeDTO,
  DashboardResponse,
  DeclaredSkillDTO,
  EvidenceGapDTO,
  EvidenceRecordDTO,
  GraphClusterNodeDTO,
  SkillSummaryDTO,
  SubmissionDTO,
  SupportedLanguage,
} from '../types/api';

const API_BASE = '/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(
  path: string,
  init?: RequestInit,
  fallback?: () => T
): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, init);
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      if (fallback) return fallback();
      throw new ApiClientError('Backend API is unavailable in static preview.', 503, 'STATIC_PREVIEW');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = data?.error?.message ?? `Request failed (${res.status})`;
      const code = data?.error?.code ?? 'API_ERROR';
      throw new ApiClientError(message, res.status, code);
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (fallback) return fallback();
    throw err;
  }
}

export const api = {
  getDashboard: () => requestJson<DashboardResponse>('/dashboard', undefined, () => demoFallback.getDashboard()),

  listSubmissions: () =>
    requestJson<{ submissions: SubmissionDTO[] }>('/submissions', undefined, () => demoFallback.listSubmissions()),

  getSubmission: (id: number) =>
    requestJson<{ submission: SubmissionDTO }>(`/submissions/${id}`, undefined, () => demoFallback.getSubmission(id)),

  createSubmission: (payload: {
    projectName: string;
    language: SupportedLanguage;
    filename: string;
    description: string;
    codeContent: string;
  }) =>
    requestJson<{ submission: SubmissionDTO }>(
      '/submissions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => demoFallback.createDemoSubmission(payload)
    ),

  uploadSubmissionFile: (formData: FormData) =>
    requestJson<{ submission: SubmissionDTO }>('/submissions', {
      method: 'POST',
      body: formData,
    }),

  analyzeSubmission: (id: number, mode?: 'live' | 'demo') =>
    requestJson<{ submission: SubmissionDTO }>(
      `/submissions/${id}/analyze`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode ? { mode } : {}),
      },
      () => demoFallback.getSubmission(id)
    ),

  deleteSubmission: (id: number) =>
    requestJson<{ deleted: boolean; id: number }>(
      `/submissions/${id}`,
      { method: 'DELETE' },
      () => ({ deleted: true, id })
    ),

  getSkillsAndGraph: () =>
    requestJson<{
      skills: SkillSummaryDTO[];
      clusters: GraphClusterNodeDTO[];
      evidenceRecords: EvidenceRecordDTO[];
    }>('/skills', undefined, () => demoFallback.getSkillsAndGraph()),

  getSkillDetail: (idOrSlug: string | number) =>
    requestJson<{ skill: SkillSummaryDTO }>(`/skills/${idOrSlug}`),

  declareSkill: (payload: {
    skillSlug: string;
    declaredLevel: 'beginner' | 'intermediate' | 'familiar';
    notes?: string;
  }) =>
    requestJson<{ declaredSkills: DeclaredSkillDTO[] }>(
      '/skills/declared',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => demoFallback.declareSkill(payload)
    ),

  removeDeclaredSkill: (skillId: number) =>
    requestJson<{ removed: boolean; declaredSkills: DeclaredSkillDTO[] }>(
      `/skills/declared/${skillId}`,
      { method: 'DELETE' },
      () => demoFallback.removeDeclaredSkill(skillId)
    ),

  getGaps: () =>
    requestJson<{
      declaredSkills: DeclaredSkillDTO[];
      verifiedSkillCount: number;
      partialSkillCount: number;
      gaps: EvidenceGapDTO[];
    }>('/gaps', undefined, () => demoFallback.getGaps()),

  listChallenges: () =>
    requestJson<{ challenges: ChallengeDTO[] }>('/challenges', undefined, () => demoFallback.listChallenges()),

  generateChallenge: (payload: {
    skillSlug?: string;
    gapId?: number;
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
  }) =>
    requestJson<{ challenge: ChallengeDTO }>(
      '/challenges/generate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => demoFallback.generateChallenge(payload)
    ),

  updateChallengeStatus: (id: number, status: 'not_started' | 'in_progress') =>
    requestJson<{ challenge: ChallengeDTO }>(
      `/challenges/${id}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      },
      () => demoFallback.updateChallengeStatus(id, status)
    ),

  submitChallenge: (
    id: number,
    payload: {
      language: SupportedLanguage;
      filename: string;
      codeContent: string;
    }
  ) =>
    requestJson<{ challenge: ChallengeDTO; passed: boolean; newEvidenceCount: number }>(
      `/challenges/${id}/submit`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => demoFallback.submitChallenge(id, payload)
    ),

  resetDemoData: () =>
    requestJson<{ reset: boolean; message: string; dashboard: DashboardResponse }>(
      '/demo/reset',
      { method: 'POST' },
      () => ({
        reset: true,
        message: 'Fictional demo profile restored.',
        dashboard: demoFallback.getDashboard(),
      })
    ),
};
