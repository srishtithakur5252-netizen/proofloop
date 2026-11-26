import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { SubmissionDTO } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { Tooltip } from '../components/Tooltip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastContext';

const CONFIDENCE_STYLE: Record<string, string> = {
  high: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  medium: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  low: 'text-slate-300 bg-slate-800 border-slate-700',
};

export const AnalysisPage: React.FC = () => {
  const { id } = useParams();
  const submissionId = Number(id);
  const [submission, setSubmission] = useState<SubmissionDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [generatingChallenge, setGeneratingChallenge] = useState<string | null>(null);

  const navigate = useNavigate();
  const { notify } = useToast();

  const loadSubmission = async () => {
    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      setError('Invalid submission ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.getSubmission(submissionId);
      setSubmission(res.submission);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load submission.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmission();
  }, [id]);

  const handleAnalyze = async (forceMode?: 'demo') => {
    if (!submission) return;
    setReanalyzing(true);
    try {
      const res = await api.analyzeSubmission(submission.id, forceMode);
      setSubmission(res.submission);
      notify(
        'success',
        `Analysis completed in ${res.submission.analysisMode === 'live' ? 'Live Gemini AI' : 'Demo'} mode.`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Analysis failed.');
      await loadSubmission();
    } finally {
      setReanalyzing(false);
    }
  };

  const handleDelete = async () => {
    if (!submission) return;
    setDeleting(true);
    try {
      await api.deleteSubmission(submission.id);
      notify('success', `Deleted "${submission.projectName}".`);
      navigate('/evidence');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete submission.');
    } finally {
      setDeleting(false);
    }
  };

  const handleGenerateChallengeForGap = async (skillName: string) => {
    setGeneratingChallenge(skillName);
    try {
      const { skills } = await api.getSkillsAndGraph();
      const match = skills.find(
        (s) =>
          s.name.toLowerCase() === skillName.toLowerCase() ||
          s.name.toLowerCase().includes(skillName.toLowerCase())
      );
      await api.generateChallenge({ skillSlug: match?.slug });
      notify('success', `Generated challenge for ${skillName}.`);
      navigate('/challenges');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to generate challenge.');
    } finally {
      setGeneratingChallenge(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-12 bg-slate-900 rounded-xl w-1/2" />
        <div className="h-44 bg-slate-900 rounded-2xl border border-slate-800" />
        <div className="h-64 bg-slate-900 rounded-2xl border border-slate-800" />
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="card-surface rounded-2xl p-8 text-center">
        <p className="text-red-400 font-medium">{error ?? 'Submission not found.'}</p>
        <Link
          to="/evidence"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm"
        >
          Back to My Evidence
        </Link>
      </div>
    );
  }

  const analysis = submission.analysis;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/evidence"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Evidence
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{submission.projectName}</h1>
            <StatusBadge status={submission.analysisStatus} />
            {submission.analysisMode !== 'none' && (
              <StatusBadge status={submission.analysisMode} />
            )}
            {submission.isDemoSample && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                Fictional Demo Sample
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 font-mono">
            {submission.filename} · {submission.language} · Submitted{' '}
            {new Date(submission.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleAnalyze()}
            disabled={reanalyzing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-blue-500/50 text-xs font-medium text-slate-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${reanalyzing ? 'animate-spin' : ''}`} />
            {reanalyzing ? 'Analyzing...' : 'Re-analyze'}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Failed / Pending State */}
      {submission.analysisStatus !== 'completed' || !analysis ? (
        <div className="card-surface rounded-2xl p-6 border-amber-500/30 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-white">
                {submission.analysisStatus === 'failed'
                  ? 'Analysis Failed — Submission Preserved'
                  : 'Submission Ready for Analysis'}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {submission.analysisError ??
                  'Run analysis to extract programming concepts, skill evidence, and potential gaps.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={reanalyzing}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
            >
              {reanalyzing ? 'Running Analysis...' : 'Run Analysis'}
            </button>
            <button
              type="button"
              onClick={() => handleAnalyze('demo')}
              disabled={reanalyzing}
              className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm font-medium"
            >
              Run Offline Demo Analyzer
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 1. Project Overview & 5. Evidence Quality */}
          <div className="grid lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 card-surface rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">1. Project Overview</h2>
                <span className="text-xs text-slate-400">
                  {submission.analysisMode === 'live' ? 'Live Gemini AI Output' : 'Deterministic Demo Output'}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{analysis.projectSummary}</p>
              {submission.description && (
                <p className="text-xs text-slate-400 border-t border-slate-800 pt-3">
                  <strong className="text-slate-300">Student notes:</strong> {submission.description}
                </p>
              )}
            </section>

            <section className="lg:col-span-5 card-surface rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Evidence Quality & Scope</h2>
                <Tooltip content="ProofLoop never claims mastery from a single code snippet and explicitly notes evidence boundaries." />
              </div>
              <p className="text-sm text-slate-300">{analysis.evidenceQuality.overallAssessment}</p>
              <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
                {analysis.evidenceQuality.uncertaintyNote}
              </p>
            </section>
          </div>

          {/* 3 & 4. Skills Demonstrated + Evidence Excerpts */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Skills Identified & Verifiable Code Excerpts
              </h2>
              <span className="text-xs text-slate-400">
                {analysis.skillEvidence.length} skill assessment{analysis.skillEvidence.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid gap-4">
              {analysis.skillEvidence.map((item, idx) => {
                const refConcept =
                  analysis.concepts[item.evidenceReferences[0] ?? 0] ?? analysis.concepts[0];
                const snippet = refConcept?.evidence[0];

                return (
                  <div key={`${item.skill}-${idx}`} className="card-surface rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-white">{item.skill}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border capitalize ${
                          CONFIDENCE_STYLE[item.confidence] ?? CONFIDENCE_STYLE.low
                        }`}
                      >
                        Confidence: {item.confidence}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Explanation
                        </p>
                        <p className="mt-1 text-slate-200 leading-relaxed">{item.explanation}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Why Evidence Supports Skill
                        </p>
                        <p className="mt-1 text-slate-300 leading-relaxed">{item.whySupports}</p>
                      </div>
                    </div>

                    {snippet && (
                      <div className="rounded-xl bg-[#070B14] border border-slate-800 overflow-hidden">
                        <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
                          <span>{snippet.file || submission.filename}</span>
                          <span>
                            {snippet.startLine === snippet.endLine
                              ? `Line ${snippet.startLine}`
                              : `Lines ${snippet.startLine}–${snippet.endLine}`}
                          </span>
                        </div>
                        <pre className="p-3.5 text-xs sm:text-sm font-mono text-blue-100 overflow-x-auto leading-relaxed">
                          <code>{snippet.excerpt}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Detected Programming Concepts */}
          <section className="card-surface rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-400" />
              Detected Programming Concepts ({analysis.concepts.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {analysis.concepts.map((concept, i) => (
                <div key={`${concept.name}-${i}`} className="p-4 rounded-xl bg-[#090E1A] border border-slate-800">
                  <p className="font-medium text-sm text-slate-100">{concept.name}</p>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{concept.description}</p>
                  {concept.evidence[0] && (
                    <p className="mt-2 text-[11px] font-mono text-blue-300">
                      {concept.evidence[0].file}:{concept.evidence[0].startLine}–{concept.evidence[0].endLine}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 6. Possible Missing Concepts & 7. Suggested Improvements */}
          <div className="grid lg:grid-cols-2 gap-6">
            <section className="card-surface rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Possible Missing Concepts / Gaps
              </h2>
              {analysis.potentialGaps.length === 0 ? (
                <p className="text-sm text-slate-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  No immediate gaps flagged for the concepts present in this file.
                </p>
              ) : (
                <div className="space-y-3">
                  {analysis.potentialGaps.map((gap, i) => (
                    <div key={`${gap.skill}-${i}`} className="p-4 rounded-xl bg-[#090E1A] border border-amber-500/25 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm text-amber-200">{gap.skill}</span>
                        <button
                          type="button"
                          onClick={() => handleGenerateChallengeForGap(gap.skill)}
                          disabled={generatingChallenge === gap.skill}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30"
                        >
                          <Target className="w-3 h-3" />
                          {generatingChallenge === gap.skill ? 'Generating...' : 'Generate Challenge'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{gap.reason}</p>
                      <p className="text-xs text-slate-400">
                        <strong className="text-slate-300">Recommended action:</strong> {gap.recommendedAction}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card-surface rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-violet-400" />
                Suggested Improvements & Limitations
              </h2>
              <ul className="space-y-2 text-sm text-slate-300">
                {analysis.suggestedImprovements.map((imp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
              {analysis.evidenceQuality.limitations.length > 0 && (
                <div className="pt-3 border-t border-slate-800">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Analysis Limitations
                  </p>
                  <ul className="space-y-1 text-xs text-slate-400">
                    {analysis.evidenceQuality.limitations.map((lim, idx) => (
                      <li key={idx}>• {lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {/* Full Source Code Reference */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Submitted Source ({submission.filename})</h2>
          <span className="text-xs text-slate-500">Read-only static view</span>
        </div>
        <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed bg-[#070B14]">
          {submission.codeContent
            .replace(/\r\n/g, '\n')
            .split('\n')
            .map((line, i) => `${String(i + 1).padStart(3, ' ')} | ${line}`)
            .join('\n')}
        </pre>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Submission?"
        description={`Deleting "${submission.projectName}" permanently removes this submission and all evidence records extracted from it.`}
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
