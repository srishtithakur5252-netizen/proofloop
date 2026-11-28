import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { ToastProvider } from './components/ToastContext';

const mockDashboard = {
  student: {
    id: 1,
    name: 'Alex Sharma',
    course: 'B.Tech.',
    institution: 'PW IOI Noida',
    profileType: 'Demo student',
    bio: 'Second-year B.Tech. student.',
  },
  summary: {
    projectsSubmitted: 4,
    skillsWithEvidence: 12,
    evidenceGaps: 4,
    challengesCompleted: 0,
  },
  skillOverview: [
    { label: 'Java', status: 'Demonstrated', evidenceCount: 4, supportingSubmissions: 2, clusterId: 'java' },
    { label: 'Python', status: 'Demonstrated', evidenceCount: 3, supportingSubmissions: 1, clusterId: 'python' },
    { label: 'HTML', status: 'Demonstrated', evidenceCount: 2, supportingSubmissions: 1, clusterId: 'frontend' },
    { label: 'CSS', status: 'Demonstrated', evidenceCount: 3, supportingSubmissions: 1, clusterId: 'frontend' },
    { label: 'JavaScript', status: 'Not yet demonstrated', evidenceCount: 0, supportingSubmissions: 0, clusterId: 'frontend' },
    { label: 'Problem Solving', status: 'Not yet demonstrated', evidenceCount: 0, supportingSubmissions: 0, clusterId: 'problem-solving' },
    { label: 'Data Structures', status: 'Demonstrated', evidenceCount: 2, supportingSubmissions: 2, clusterId: 'data-structures' },
    { label: 'Object-Oriented Programming', status: 'Partially demonstrated', evidenceCount: 1, supportingSubmissions: 1, clusterId: 'oop' },
  ],
  recentSubmissions: [
    {
      id: 2,
      projectName: 'Array Practice',
      language: 'Java',
      filename: 'ArrayStats.java',
      createdAt: '2026-11-20T10:00:00Z',
      analysisStatus: 'completed',
      analysisMode: 'demo',
      isDemoSample: true,
      skillsDetected: [
        { skillId: 4, skillSlug: 'java-arrays', skillName: 'Java Arrays', status: 'demonstrated', confidence: 'high' },
      ],
    },
  ],
  aiInsight: 'Your recent submissions demonstrate Java fundamentals and array manipulation.',
  topGap: {
    id: 9,
    skillId: 9,
    skillSlug: 'java-inheritance',
    skillName: 'Inheritance',
    category: 'Java',
    isDeclared: true,
    declaredLevel: 'intermediate',
    gapType: 'declared_no_evidence',
    severity: 'high',
    existingEvidence: 'No verified submission evidence recorded yet.',
    missingEvidence: 'extends, super()',
    explanation: 'Declared OOP inheritance lacks verified code evidence.',
    recommendedAction: 'Create a Book & DigitalBook inheritance hierarchy.',
    supportingSubmissionCount: 0,
  },
  recommendedChallenge: null,
  aiEngineStatus: { geminiConfigured: false, activeMode: 'demo' },
};

const mockSkillsResponse = {
  skills: [
    {
      id: 4,
      slug: 'java-arrays',
      name: 'Java Arrays',
      category: 'Java',
      graphCluster: 'data-structures',
      description: 'Fixed-size Java arrays.',
      visualStatus: 'evidence_available',
      evidenceStrength: 'Moderate',
      supportingSubmissionsCount: 1,
      evidenceCount: 1,
      isDeclared: true,
      declaredLevel: 'familiar',
      supportingProjects: [{ id: 2, name: 'Array Practice', language: 'Java', sourceType: 'submission' }],
      evidenceExcerpts: [
        {
          id: 1,
          submissionId: 2,
          challengeSubmissionId: null,
          projectName: 'Array Practice',
          skillId: 4,
          skillSlug: 'java-arrays',
          skillName: 'Java Arrays',
          conceptName: 'Array Initialization',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Initializes integer array.',
          whySupports: 'Direct array literal.',
          sourceFilename: 'ArrayStats.java',
          startLine: 34,
          endLine: 35,
          excerpt: 'int[] labScores = {78, 84, 91};',
          analysisMode: 'demo',
          createdAt: '2026-11-20T10:00:00Z',
        },
      ],
    },
    {
      id: 9,
      slug: 'java-inheritance',
      name: 'Inheritance',
      category: 'Java',
      graphCluster: 'oop',
      description: 'Extending parent classes with extends.',
      visualStatus: 'not_demonstrated',
      evidenceStrength: 'None',
      supportingSubmissionsCount: 0,
      evidenceCount: 0,
      isDeclared: true,
      declaredLevel: 'intermediate',
      supportingProjects: [],
      evidenceExcerpts: [],
    },
  ],
  clusters: [
    {
      id: 'java',
      name: 'Java',
      description: 'Core Java fundamentals.',
      angleDeg: -90,
      visualStatus: 'evidence_available',
      evidenceStrength: 'Strong',
      supportingSubmissionsCount: 2,
      demonstratedSkillsCount: 4,
      partialSkillsCount: 0,
      totalSkillsCount: 6,
      connectedProjects: [{ id: 2, name: 'Array Practice', language: 'Java' }],
      skills: [],
      evidenceExcerpts: [],
      missingSkills: [],
      suggestedChallenge: null,
    },
    {
      id: 'oop',
      name: 'OOP',
      description: 'Object-Oriented Programming.',
      angleDeg: -30,
      visualStatus: 'partial_evidence',
      evidenceStrength: 'Initial',
      supportingSubmissionsCount: 1,
      demonstratedSkillsCount: 0,
      partialSkillsCount: 1,
      totalSkillsCount: 3,
      connectedProjects: [{ id: 2, name: 'Array Practice', language: 'Java' }],
      skills: [],
      evidenceExcerpts: [],
      missingSkills: [{ id: 9, slug: 'java-inheritance', name: 'Inheritance', description: 'extends & super()' }],
      suggestedChallenge: { title: 'Library Hierarchy', skillSlug: 'java-inheritance', skillName: 'Inheritance' },
    },
  ],
  evidenceRecords: [],
};

const mockChallenge = {
  id: 1,
  studentId: 1,
  skillId: 9,
  skillSlug: 'java-inheritance',
  skillName: 'Inheritance',
  title: 'Library Catalog: Book & DigitalBook Hierarchy',
  skillTested: 'Inheritance',
  problemStatement: 'Create a Book parent class and DigitalBook child class.',
  requirements: ['Define Book parent class', 'Extend Book with super()'],
  expectedLearningOutcome: 'Demonstrate Java inheritance.',
  difficulty: 'beginner',
  acceptanceCriteria: ['Uses extends', 'Uses super()'],
  hints: ['Use extends Book'],
  status: 'not_started',
  starterLanguage: 'Java',
  generatedMode: 'demo',
  isDemoSample: true,
  createdAt: '2026-11-20T10:00:00Z',
  latestSubmission: null,
};

function renderAt(route: string) {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </ToastProvider>
  );
}

describe('ProofLoop Frontend Application', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/api/dashboard')) {
          return new Response(JSON.stringify(mockDashboard), { status: 200 });
        }
        if (url.endsWith('/api/skills')) {
          return new Response(JSON.stringify(mockSkillsResponse), { status: 200 });
        }
        if (url.endsWith('/api/gaps')) {
          return new Response(
            JSON.stringify({
              declaredSkills: [
                {
                  id: 1,
                  skillId: 9,
                  skillSlug: 'java-inheritance',
                  skillName: 'Inheritance',
                  category: 'Java',
                  declaredLevel: 'intermediate',
                  notes: '',
                  createdAt: '2026-11-20T10:00:00Z',
                },
              ],
              verifiedSkillCount: 1,
              partialSkillCount: 1,
              gaps: [mockDashboard.topGap],
            }),
            { status: 200 }
          );
        }
        if (url.endsWith('/api/challenges') && method === 'GET') {
          return new Response(JSON.stringify({ challenges: [mockChallenge] }), { status: 200 });
        }
        if (url.endsWith('/api/challenges/1/status') && method === 'PATCH') {
          return new Response(
            JSON.stringify({ challenge: { ...mockChallenge, status: 'in_progress' } }),
            { status: 200 }
          );
        }
        if (url.endsWith('/api/challenges/1/submit') && method === 'POST') {
          return new Response(
            JSON.stringify({
              passed: true,
              newEvidenceCount: 1,
              challenge: {
                ...mockChallenge,
                status: 'completed',
                latestSubmission: {
                  id: 1,
                  language: 'Java',
                  filename: 'DigitalBook.java',
                  passed: true,
                  feedback: 'Passed all acceptance checks.',
                  criteriaResults: [{ criterion: 'Uses extends', met: true, observation: 'Found extends' }],
                  analysisMode: 'demo',
                  createdAt: '2026-11-26T10:00:00Z',
                },
              },
            }),
            { status: 200 }
          );
        }
        if (url.endsWith('/api/submissions/2')) {
          return new Response(
            JSON.stringify({
              submission: {
                id: 2,
                studentId: 1,
                projectName: 'Array Practice',
                language: 'Java',
                filename: 'ArrayStats.java',
                description: 'Array stats',
                codeContent: 'int[] labScores = {78, 84};',
                analysisStatus: 'completed',
                analysisMode: 'demo',
                analysisStage: 'completed',
                analysisError: null,
                isDemoSample: true,
                analyzedAt: '2026-11-20T10:00:00Z',
                createdAt: '2026-11-20T10:00:00Z',
                skillsDetected: [],
                analysis: {
                  projectSummary: 'Processes integer arrays.',
                  language: 'Java',
                  concepts: [
                    {
                      name: 'Array Initialization',
                      description: 'Initializes integer array.',
                      evidence: [
                        { file: 'ArrayStats.java', startLine: 1, endLine: 1, excerpt: 'int[] labScores = {78, 84};' },
                      ],
                    },
                  ],
                  skillEvidence: [
                    {
                      skill: 'Java Arrays',
                      status: 'demonstrated',
                      confidence: 'high',
                      explanation: 'Initializes integer array.',
                      whySupports: 'Direct array syntax.',
                      evidenceReferences: [0],
                    },
                  ],
                  evidenceQuality: {
                    overallAssessment: 'Solid array evidence.',
                    strengths: ['Clear array indexing'],
                    limitations: ['No inheritance'],
                    uncertaintyNote: 'Demo output.',
                  },
                  potentialGaps: [],
                  recommendations: [],
                  suggestedImprovements: ['Add unit checks'],
                },
              },
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({}), { status: 200 });
      })
    );
  });

  it('renders Landing Page with hero copy, skip link, and CTAs', () => {
    renderAt('/');
    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(screen.getByText('Your skills deserve proof.')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Build My Skill Profile/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /Explore Demo/i }).length).toBeGreaterThan(0);
  });

  it('supports keyboard Escape dismissal on Reset Demo confirmation dialog', async () => {
    const user = userEvent.setup();
    renderAt('/dashboard');
    await waitFor(() => {
      expect(screen.getByText('Welcome back, Alex.')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Reset Demo/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays Dashboard metrics, skill overview, and recent submissions', async () => {
    renderAt('/dashboard');
    await waitFor(() => {
      expect(screen.getByText('Welcome back, Alex.')).toBeInTheDocument();
    });
    expect(screen.getByText('Projects Submitted')).toBeInTheDocument();
    expect(screen.getByText('Skills With Evidence')).toBeInTheDocument();
    expect(screen.getByText('Array Practice')).toBeInTheDocument();
    expect(screen.getByText('Object-Oriented Programming')).toBeInTheDocument();
  });

  it('validates Upload form extension mismatch before submitting', async () => {
    const user = userEvent.setup();
    renderAt('/upload');

    await user.type(await screen.findByLabelText(/Project Name/i), 'Test Project');
    const filenameInput = screen.getByLabelText(/Filename/i);
    await user.clear(filenameInput);
    await user.type(filenameInput, 'wrong.py');
    fireEvent.change(screen.getByLabelText(/Code Editor/i), {
      target: { value: 'public class Test { int a = 1; }' },
    });
    await user.click(screen.getByRole('button', { name: /Analyze Submission/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/must end with \.java/i);
  });

  it('renders AI Evidence Analysis details with code excerpt and line numbers', async () => {
    renderAt('/analysis/2');
    await waitFor(() => {
      expect(screen.getByText('Array Practice')).toBeInTheDocument();
    });
    expect(screen.getByText('Java Arrays')).toBeInTheDocument();
    expect(screen.getByText('Line 1')).toBeInTheDocument();
  });

  it('updates Skill Graph detail panel when clicking OOP node', async () => {
    const user = userEvent.setup();
    renderAt('/skill-graph');
    await waitFor(() => {
      expect(screen.getByText('Interactive Skill Graph')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /OOP \(Initial\)/i }));
    expect(screen.getByText(/Object-Oriented Programming\./i)).toBeInTheDocument();
    expect(screen.getByText(/Missing Evidence \(1\)/i)).toBeInTheDocument();
  });

  it('displays Evidence Gap Detector results', async () => {
    renderAt('/gaps');
    await waitFor(() => {
      expect(screen.getByText('Evidence Gap Detector')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Inheritance').length).toBeGreaterThan(0);
    expect(screen.getByText(/Create a Book & DigitalBook inheritance hierarchy/i)).toBeInTheDocument();
  });

  it('allows starting and submitting a Challenge solution', async () => {
    const user = userEvent.setup();
    renderAt('/challenges');
    await waitFor(() => {
      expect(
        screen.getAllByText('Library Catalog: Book & DigitalBook Hierarchy').length
      ).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: /Start Challenge/i }));
    await waitFor(() => {
      expect(screen.getAllByText('In progress').length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: /Analyze & Submit Solution/i }));
    await waitFor(() => {
      expect(screen.getByText(/Verification Passed — Skill Evidence Recorded/i)).toBeInTheDocument();
    });
  });
});
